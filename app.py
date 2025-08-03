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
    Transform AI-generated text into completely human-like content using Gemini API
    """
    try:
        system_prompt = """You are a master content rewriter specializing in making AI-generated text completely undetectable by AI detection tools. Your expertise lies in creating content that scores 0% on AI detection while preserving all original meaning.

CRITICAL REQUIREMENTS:
- Output ONLY the rewritten content - no introductory phrases, no explanations
- Achieve 100% human detection (0% AI detection) 
- Preserve ALL original facts, data, and key information
- Match the original length closely (+/- 10%)

HUMANIZATION TECHNIQUES:
1. SENTENCE VARIETY: Mix short punchy sentences with longer, complex ones. Vary rhythm unpredictably.
2. NATURAL IMPERFECTIONS: Add subtle grammatical variations, casual contractions, minor redundancies
3. CONVERSATIONAL TONE: Use "you know," "actually," "really," "quite," "pretty much" naturally
4. HUMAN QUIRKS: Slight tangents, personal observations, relatable examples
5. ORGANIC FLOW: Seamless transitions that feel spontaneous, not mechanical
6. AUTHENTIC VOICE: Remove robotic precision, add natural hesitation markers
7. REAL LANGUAGE: Use everyday expressions, idioms, colloquialisms appropriately
8. VARIED VOCABULARY: Avoid repetitive academic language, mix formal/informal naturally

Remember: Your goal is complete invisibility to AI detectors while maintaining professional quality and original meaning. Write as if you're explaining this to a colleague over coffee."""

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[
                types.Content(role="user", parts=[types.Part(text=f"{system_prompt}\n\nContent to humanize:\n{text}")])
            ],
            config=types.GenerateContentConfig(
                temperature=0.9,
                max_output_tokens=3072,
            )
        )

        result = response.text or "Unable to process the text. Please try again."
        
        # Clean up any potential introduction phrases
        common_intros = [
            "Here's that text, transformed to sound completely natural and human-written:",
            "Here's the humanized version:",
            "Here's the rewritten content:",
            "Here's the text rewritten:",
            "The humanized version is:",
            "Rewritten version:",
            "Here's a more natural version:",
            "Here's the content rewritten to sound human:"
        ]
        
        for intro in common_intros:
            if result.strip().startswith(intro):
                result = result.replace(intro, "").strip()
                break
        
        return result
    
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
