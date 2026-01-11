from flask import Flask, request, jsonify
from flask_cors import CORS
import webbrowser
import subprocess
import platform


#  bhai suno
# first the install 
# To run:
# Install: pip install flask flask-cors
# Run: python jarvis_backend.py
# Your frontend will auto-connect!


app = Flask(__name__)
CORS(app)

# Simple application mapping
APPS = {
    # Websites
    'youtube': 'https://www.youtube.com',
    'google': 'https://www.google.com',
    'gmail': 'https://mail.google.com',
    'facebook': 'https://www.facebook.com',
    'twitter': 'https://www.twitter.com',
    'netflix': 'https://www.netflix.com',
    'github': 'https://github.com/harshvardhan765',
    'instagram' : 'https://www.instagram.com/monarch_life1?igsh=MTdydzJ4eGNkdHR1aQ==',
    'linkedin': 'https://www.linkedin.com/in/harshvardhanshah99?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app',
    
    # Desktop Apps (cross-platform)
    'notepad': {
        'Windows': 'notepad',
        'Darwin': 'open -a TextEdit',
        'Linux': 'gedit'
    },
    'calculator': {
        'Windows': 'calc',
        'Darwin': 'open -a Calculator',
        'Linux': 'gnome-calculator'
    },
    'chrome': {
        'Windows': 'chrome',
        'Darwin': 'open -a "Google Chrome"',
        'Linux': 'google-chrome'
    }
}
# funciton 
def get_os():
    return platform.system()

def open_app(command):
    """Open website or application based on command"""
    command = command.lower()
    
    print(f"🔍 Searching for: '{command}'")
    
    # Check for websites
    for app_name, url in APPS.items():
        if isinstance(url, str) and (app_name in command or f"open {app_name}" in command):
            print(f"✅ Match found: {app_name} (website)")
            webbrowser.open(url)
            return True, f"Opening {app_name.title()}, master "
    
    # Check for desktop apps
    for app_name, app_info in APPS.items():
        if isinstance(app_info, dict) and (app_name in command or f"open {app_name}" in command):
            print(f"✅ Match found: {app_name} (application)")
            os_name = get_os()
            cmd = app_info.get(os_name)
            if cmd:
                subprocess.Popen(cmd, shell=True)
                return True, f"Launching {app_name.title()}, master"
    
    print(f"❌ No match found for: '{command}'")
    return False, "I don't recognize that command, master"

@app.route('/api/command', methods=['POST'])
def handle_command():
    try:
        data = request.json
        command = data.get('command', '')
        
        success, message = open_app(command)
        
        if success:
            return jsonify({
                'status': 'success',
                'message': message
            })
        else:
            return jsonify({
                'status': 'error',
                'message': message
            }), 400
            
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'online',
        'os': get_os()
    })

if __name__ == '__main__':
    print("🤖 JARVIS Backend Started")
    print("📍 http://localhost:5000")
    print(f"💻 OS: {get_os()}")
    app.run(debug=True, host='0.0.0.0', port=5000)