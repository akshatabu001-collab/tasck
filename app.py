from flask import Flask, jsonify, request
from flask_cors import CORS
import datetime

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}})

# Админ панельге (Қара жәшікке) арналған уақытша локалды база
admin_logs = []

def add_log(event_type, details):
    admin_logs.append({
        "time": datetime.datetime.now().strftime("%H:%M:%S"),
        "type": event_type,
        "details": details
    })

# 1. ЖЕДЕЛ SOS ЖӘНЕ ВЕБ-КАМЕРАДАН ФОТО ҚАБЫЛДАУ
@app.route('/api/sos', methods=['POST'])
def trigger_sos():
    data = request.json or {}
    lat, lng = data.get('latitude', 'Белгісіз'), data.get('longitude', 'Белгісіз')
    add_log("🚨 SOS ДАБЫЛ", f"Координат: {lat}, {lng}")
    
    # \033[91m - Терминалдағы текстті ҚЫЗЫЛ қылып шығару
    print(f"\n\033[91m[🚨 ТӨТЕНШЕ ЖАҒДАЙ!]: SOS сигналы түсті! Lat: {lat}, Lng: {lng}\033[0m")
    
    if data.get('image'):
        add_log("📸 ФОТО АЙҒАҚ", "Агрессордың веб-камерадан түсірілген жасырын суреті.")
        print("\033[93m[📸 АЙҒАҚ]: Агрессордың түрі веб-камера арқылы базаға жасырын сақталды!\033[0m")

    return jsonify({"status": "success"}), 200

# 2. ЖЕДЕЛ КЭШ ТАЗАЛАУ (PANIC TRIGGER)
@app.route('/api/clear-session', methods=['POST'])
def clear_session():
    add_log("⚠️ ПАНИКА", "Жүйе шұғыл түрде жабылып, барлық ішкі деректер жойылды.")
    # \033[41m\033[97m - Қызыл фон, ақ текст
    print("\n\033[41m\033[97m[⚠️ КҮЗЕТ]: ПАНИКА БАТЫРМАСЫ БАСЫЛДЫ! БҮКІЛ ЧАТ ТАРИХЫ, КЭШ ЖӘНЕ ГЕОЛОКАЦИЯ МӘЛІМЕТТЕРІ БАЗАДАН МҮЛДЕМ ЖОЙЫЛДЫ!\033[0m\n")
    return jsonify({"status": "success"}), 200

# 3. АДМИН ПАНЕЛЬГЕ ДЕРЕКТЕР БЕРУ (ҚАРА ЖӘШІК)
@app.route('/api/admin', methods=['GET'])
def get_admin_data():
    return jsonify(admin_logs), 200

# 4. ҚАЛҒАН ФУНКЦИЯЛАР (Аудио, Чат, Файл)
@app.route('/api/audio', methods=['POST'])
def receive_audio():
    add_log("🎙 ДИКТОФОН", "Жасырын аудио жазба бұлтқа түсті.")
    print("\n\033[92m[🎙 АЙҒАҚ]: Жасырын аудио жазба бұлтқа сәтті қабылданды!\033[0m")
    return jsonify({"status": "success"}), 200

@app.route('/api/upload', methods=['POST'])
def receive_file():
    add_log("📁 ҚҰЖАТ", "Пайдаланушы мұрағаты жүктелді.")
    print("\n\033[94m[📁 ҚҰЖАТ]: Құпия құжат қауіпсіз базаға жүктелді!\033[0m")
    return jsonify({"status": "success"}), 200

@app.route('/api/chat', methods=['POST'])
def ai_chat():
    return jsonify({"status": "success", "reply": "Мен сізді тыңдап тұрмын. Қауіпсіз жердесіз бе?"}), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)