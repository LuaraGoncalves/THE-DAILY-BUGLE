from flask import Flask, request, jsonify, render_template
from bot import simple_nlp_response
from scraper import get_latest_news
from database import init_db, save_message
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

init_db()

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/chat", methods=["POST"])
def chat():
    user_input = request.json["message"]
    response, action = simple_nlp_response(user_input)
    
    if action == "scrape_news":
        news = get_latest_news()
        response = "\n".join(news)

    save_message(user_input, response)
    return jsonify({"response": response})

@app.route("/history", methods=["GET"])
def history():
    import sqlite3
    conn = sqlite3.connect("chatbot.db")
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM messages ORDER BY id DESC LIMIT 10")
    data = cursor.fetchall()
    conn.close()
    return jsonify(data)

if __name__ == "__main__":
    app.run(debug=True)


