from flask import Flask, request, jsonify, render_template
from bot.nlp import simple_nlp_response
from scraper import get_latest_news
from database import init_db, save_message
from flask_cors import CORS
# backend/app.py


app = Flask(__name__)
CORS(app)

init_db()

@app.route("/")
def index():
    return render_template("index.html")

# ...existing code...
@app.route("/chat", methods=["POST"])
def chat():
    user_input = request.json["message"]
    response, action = simple_nlp_response(user_input)

    if action == "scrape_news":
        tema = None
        user_input_norm = user_input.lower()
        if "politica" in user_input_norm or "política" in user_input_norm:
            tema = "politica"
        elif "tecnologia" in user_input_norm:
            tema = "tecnologia"
        elif "esporte" in user_input_norm or "esportes" in user_input_norm:
            tema = "esportes"

        news = get_latest_news(filtro=tema)
        print("DEBUG news:", news)  # Adicione este print para depuração

        if news:
            news_response = "\n\n".join([f"[{n['site']}] {n['title']} - {n['url']}" for n in news])
            response = f"{response}\n\n{news_response}"
        else:
            response = "Não encontrei notícias recentes nesse tema."

    save_message(user_input, response)
    return jsonify({"response": response})
# ...existing code...

@app.route("/news", methods=["GET"])
def news_by_filter():
    tema = request.args.get("tema")  # Ex: /news?tema=tecnologia
    news = get_latest_news(filtro=tema)
    return jsonify(news)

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
