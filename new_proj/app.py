#importing required libraries

from flask import Flask, request, render_template
import numpy as np
import pandas as pd
from sklearn import metrics 
import warnings
import pickle
warnings.filterwarnings('ignore')
from feature import FeatureExtraction
from flask import jsonify

file = open("pickle/model4.pkl","rb")
gbc = pickle.load(file)
file.close()


app = Flask(__name__)

@app.route("/", methods=["GET", "POST"])
def index1():
    if request.method == "POST":

        url = request.form["url"]
        obj = FeatureExtraction(url)
        x = np.array(obj.getFeaturesList()).reshape(1,30) 

        y_pred =gbc.predict(x)[0]
        print(f"Prediction: {y_pred}")
        #1 is safe       
        #-1 is unsafe
        y_pro_phishing = gbc.predict_proba(x)[0,0]
        y_pro_non_phishing = gbc.predict_proba(x)[0,1]
        # if(y_pred ==1 ):
        # pred = "It is {0:.2f} % safe to go ".format(y_pro_phishing*100)
        return render_template('index1.html',xx =round(y_pro_non_phishing,2),url=url )
    return render_template("index1.html", xx =-1)


@app.route('/check_url', methods=['POST'])
def check_url():
    try:
        # Parse the JSON data from the request
        data = request.json
        print(f"Received data: {data}")
        url = data.get('url', '').strip()
        
        if not url:
            return jsonify({'error': 'No URL provided'}), 400
        
        # Extract features and make predictions
        obj = FeatureExtraction(url)
        x = np.array(obj.getFeaturesList()).reshape(1, 30)
        y_pred = gbc.predict(x)[0]  # 1 (safe) or -1 (malicious)
        is_malicious = int(y_pred == -1)  # Convert to boolean

        # Return the result as JSON
        return jsonify({'is_malicious': is_malicious})
    
    except Exception as e:
        # Log the error and return an appropriate response
        print(f"Error in /check_url: {e}")
        return jsonify({'error': 'An error occurred while processing the URL'}), 500


@app.route("/checker")
def checker():
    return render_template("checker.html")

# Route for the info page (info.html)
@app.route("/info")
def info():
    return render_template("info.html")


if __name__ == "__main__":
    app.run(debug=True)