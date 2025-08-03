import os
import logging
from flask import Flask, render_template, request, jsonify
from humanizer import AITextHumanizer

# Configure logging
logging.basicConfig(level=logging.DEBUG)

# Create Flask app
app = Flask(__name__)
app.secret_key = os.environ.get("SESSION_SECRET", "dev-secret-key")

# Initialize NLP-based humanizer
humanizer = AITextHumanizer()

def humanize_text(text: str) -> dict:
    """
    Transform AI-generated text into completely human-like content using advanced NLP techniques
    """
    try:
        # Use the NLP-based humanizer
        humanized_text = humanizer.humanize_text(text)
        
        # Calculate humanization metrics
        metrics = humanizer.get_humanization_score(text, humanized_text)
        
        return {
            'success': True,
            'humanized_text': humanized_text,
            'metrics': metrics
        }
        
    except Exception as e:
        logging.error(f"Error in humanize_text: {e}")
        return {
            'success': False,
            'error': f"Unable to process the text. Please try again. ({str(e)})"
        }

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
            result = humanize_text(input_text)
            
            if result['success']:
                return jsonify({
                    'success': True,
                    'humanized_text': result['humanized_text'],
                    'original_length': len(input_text),
                    'humanized_length': len(result['humanized_text']),
                    'human_score': result['metrics']['human_score'],
                    'ai_score': result['metrics']['ai_score'],
                    'reading_ease': result['metrics']['reading_ease'],
                    'casual_expressions': result['metrics']['casual_expressions'],
                    'contractions': result['metrics']['contractions'],
                    'sentence_variety': result['metrics']['sentence_variety']
                })
            else:
                return jsonify(result)
            
        except Exception as e:
            logging.error(f"Error processing request: {str(e)}")
            return jsonify({
                'success': False,
                'error': 'An unexpected error occurred. Please try again.'
            })
    
    return render_template('index.html')

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)