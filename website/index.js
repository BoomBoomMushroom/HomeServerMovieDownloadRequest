const searchBar = document.getElementById("searchBar")
const searchResultsContainer = document.getElementById("searchResultsContainer")


let searchWait = null;

searchBar.addEventListener("input", (e)=>{
    clearTimeout(searchWait)

    let params = new URLSearchParams(window.location.search);
    params.set("query", searchBar.value)

    window.history.replaceState(null, null, `${window.location.pathname}?${params.toString()}`)

    searchWait = setTimeout(() => {
        preformSearch()
    }, 300);
})

function preformSearch(){
    let params = new URLSearchParams(window.location.search)
    query = params.get("query")
    if(query == ""){
        removeSearchResults()
        return
    }
    
    let xmlHttp = new XMLHttpRequest();
    xmlHttp.onreadystatechange = function(){
        if(xmlHttp.readyState == 4 && xmlHttp.status == 200){
            let responseJson = JSON.parse(xmlHttp.responseText)
            responseJson.sort((a, b) => b.popularity - a.popularity);
            console.log(responseJson)
            removeSearchResults()
            for(let i=0; i<responseJson.length; i++){
                loadMovieImage(responseJson[i])
            }
        }
    }
    xmlHttp.open("GET", API_URL + `/searchTMDB?query=${query}`)
    xmlHttp.send(null)
}


function loadMovieImage(data){
    let imageUrl = data["image"]
    if(imageUrl == ""){ imageUrl = "./images/noImage.svg" }

    let mainDiv = document.createElement("a")
    mainDiv.classList.add("movieCard")

    let imageEle = document.createElement("img")
    imageEle.src = imageUrl
    imageEle.classList.add("movieCardImage")
    
    let titleEle = document.createElement("p")
    titleEle.innerText = data["title"]

    let yearEle = document.createElement("p")
    yearEle.innerText = data["releaseDate"].split("-")[0]

    mainDiv.href = `./submitRequest.html?title=${titleEle.innerText}&year=${yearEle.innerText}&id=${data['tmdbId']}&image=${imageEle.src}`

    mainDiv.appendChild(imageEle)
    mainDiv.appendChild(titleEle)
    mainDiv.appendChild(yearEle)

    let insertIndex = -1;
    if(data["isMovie"]){
        insertIndex = [...searchResultsContainer.children].findIndex( child => child.matches("h2") && child.innerText.trim() === "Shows" );
    }

    searchResultsContainer.insertBefore(mainDiv, searchResultsContainer.children[insertIndex] ?? null)
    //searchResultsContainer.appendChild(mainDiv)
}

function removeSearchResults(){
    for(let i=0; i<searchResultsContainer.children.length; i++){
        let c = searchResultsContainer.children[i];
        if(c.tagName == "H2"){ continue; }
        searchResultsContainer.removeChild(c)
        i--;
    }
}

function onPageLoad(){
    let params = new URLSearchParams(window.location.search)
    query = params.get("query")
    if(query == null){ query = ""; }
    searchBar.value = query

    searchBar.dispatchEvent( new Event("input") )
}

onPageLoad()

