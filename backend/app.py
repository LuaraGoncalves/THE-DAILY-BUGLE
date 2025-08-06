from flask import Flask, request, jsonify, render_template
from bot.nlp import simple_nlp_response
from scraper import get_latest_news
from database import init_db, save_message
from flask_cors import CORS
# backend/app.py


app = Flask(__name__, template_folder='../frontend/templates', static_folder='../frontend/static')
CORS(app)

init_db()

@app.route("/")
def index():
    return render_template("index.html")

# ...existing code...
@app.route("/chat", methods=["POST"])
def chat():
    user_input = request.json["message"]
    response, action, category = simple_nlp_response(user_input)

    if action == "scrape_news":
        news = get_latest_news(filtro=category)
        print(f"DEBUG: Categoria={category}, Notícias Encontradas={len(news)}")

        if news:
            news_response = "\n\n".join([f"[{n['site']}] {n['title']} - {n['url']}" for n in news])
            response = f"{response}\n\n{news_response}"
        else:
            response = f"Não encontrei notícias recentes sobre {category}."
    
    # Se a ação for para clarificar, apenas retorne a pergunta
    elif action == "clarify_news":
        pass  # A resposta já está definida como a pergunta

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
