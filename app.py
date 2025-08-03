import os
import logging
from flask import Flask, render_template, request, jsonify
from google import genai
from google.genai import types

# Configure logging
logging.basicConfig(level=logging.DEBUG)

# Create Flask app
app = Flask(__name__)
app.secret_key = os.environ.get("SESSION_SECRET", "dev-secret-key")

# Initialize Gemini client
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

def humanize_text(text: str) -> str:
    """
    Transform AI-generated text into more human-like content using Gemini API
    """
    try:
        system_prompt = """You are an expert content writer who specializes in making AI-generated text sound completely natural and human-written. Your task is to transform the given text while:

1. Maintaining the original meaning and key information
2. Making it sound conversational and natural
3. Adding human-like variations in sentence structure
4. Including appropriate transitions and flow
5. Ensuring it passes AI detection tools
6. Keeping the same approximate length
7. Using natural vocabulary and phrasing
8. Adding subtle imperfections that make it sound authentically human

Transform the following AI-generated text into natural, human-written content:"""

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[
                types.Content(role="user", parts=[types.Part(text=f"{system_prompt}\n\n{text}")])
            ],
            config=types.GenerateContentConfig(
                temperature=0.7,
                max_output_tokens=2048,
            )
        )

        return response.text or "Unable to process the text. Please try again."
    
    except Exception as e:
        logging.error(f"Error humanizing text: {str(e)}")
        return f"Error processing text: {str(e)}"

@app.route('/', methods=['GET', 'POST'])
def index():
    if request.method == 'POST':
        input_text = request.form.get('input_text', '').strip()
        
        if not input_text:
            return jsonify({
                'success': False,
                'error': 'Please enter some text to humanize.'
            })
        
        if len(input_text) > 5000:
            return jsonify({
                'success': False,
                'error': 'Text is too long. Please limit to 5000 characters.'
            })
        
        try:
            humanized_text = humanize_text(input_text)
            return jsonify({
                'success': True,
                'humanized_text': humanized_text,
                'original_length': len(input_text),
                'humanized_length': len(humanized_text)
            })
        except Exception as e:
            logging.error(f"Error in humanization process: {str(e)}")
            return jsonify({
                'success': False,
                'error': 'An error occurred while processing your text. Please try again.'
            })
    
    return render_template('index.html')

@app.route('/health')
def health():
    """Health check endpoint"""
    return jsonify({'status': 'healthy'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
