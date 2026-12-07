const DEV_API_URL = "http://127.0.0.1:5003"
const PROD_API_URL = "?"
// use dev api url if hostname is 127.0.0.1 or localhost
let API_URL = (["127.0.0.1", "localhost"].indexOf(window.location.hostname) == -1) ? PROD_API_URL : DEV_API_URL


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
    if(imageUrl == ""){ imageUrl = "https://www.themoviedb.org/assets/v4/glyphicons/basic/glyphicons-basic-38-picture-grey-c2ebdbb057f2a7614185931650f8cee23fa137b93812ccb132b9df511df1cfac.svg" }

    let mainDiv = document.createElement("div")
    mainDiv.classList.add("movieCard")

    let imageEle = document.createElement("img")
    imageEle.src = imageUrl
    
    let titleEle = document.createElement("p")
    titleEle.innerText = data["title"]

    let yearEle = document.createElement("p")
    yearEle.innerText = data["releaseDate"].split("-")[0]
    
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
    searchBar.value = query
    preformSearch()
}
onPageLoad()