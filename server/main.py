from flask import Flask, request
from flask_cors import CORS

import requests
import json

onRequestWebhook = ""
with open("./newRequestWebhook.txt", "r") as f:
    onRequestWebhook = f.read().strip()


tmdbApiKey = ""
with open("./tmdbAPIKey.txt", "r") as f:
    tmdbApiKey = f.read().strip()

def sendWebhookMessage(webhookUrl, message):
    if webhookUrl == None: return
    requests.post(webhookUrl, {"content": message})



app = Flask(__name__)
cors = CORS(app)

@app.route("/searchTMDB", methods=["GET"])
def searchTMDB():
    data: list[dict[str,str]] = []
    
    searchQuery = request.args.get('query')
    if searchQuery == "": return []
    
    url = f"https://api.themoviedb.org/3/search/multi?query={searchQuery}&include_adult=false&language=en-US&page=1"
    headers = {
        "accept": "application/json",
        "Authorization": f"Bearer {tmdbApiKey}"
    }
    response = requests.get(url, headers=headers)
    rawResults: dict[str, list[str,str]] = response.json()
    
    for result in rawResults["results"]:
        if result["media_type"] not in ["movie", "tv"]: continue # a person or something else, continue
        
        posterUrl = result['poster_path']
        imageUrl = "" if posterUrl==None else f"https://image.tmdb.org/t/p/original/{posterUrl}"
        
        isMovie = result["media_type"]=="movie" # either "movie" or "tv"
        title = result["title"] if isMovie else result["name"]
        releaseDate = result["release_date"] if isMovie else result["first_air_date"]
        
        data.append({
            "tmdbId": result["id"],
            "isAdult": result["adult"],
            "title": title,
            "desc": result["overview"],
            "releaseDate": releaseDate,
            "image": imageUrl,
            "isMovie": isMovie, 
            "popularity": result["popularity"],
        })

    return data

@app.route("/request", methods=["POST"])
def requestMovie():
    data = request.form
    name: str = data["name"]
    movieTitle: str = data["title"]
    movieYear: int = data["year"]
    tmdbId: str = data["tmdbId"]
    imageUrl: str = data["imageUrl"]
    
    message: str = f"**{name}** is requesting *{movieTitle}* ({movieYear}) [[tmdb={tmdbId}]]({imageUrl})"
    sendWebhookMessage(onRequestWebhook, message)
    
    successHtml = ""
    with open("./success.html", "r") as f: successHtml = f.read()
    return successHtml

if __name__ == '__main__':
    app.run(host="0.0.0.0", port=5003)