const nameInputEle = document.getElementById("nameInput")

nameInputEle.addEventListener("input", (e)=>{
    localStorage.setItem("name", nameInputEle.value);
})

function onFail(){
    history.back()
}

function onPageLoad(){
    let savedName = localStorage.getItem("name")
    if(savedName == null){ savedName = "" }
    nameInputEle.value = savedName

    let params = new URLSearchParams(window.location.search)
    title = params.get("title")
    year = params.get("year")
    tmdbId = params.get("id")
    imageUrl = params.get("image")
    if(title == null){ return onFail(); }
    if(year == null){ return onFail(); }
    if(tmdbId == null){ return onFail(); }
    if(imageUrl == null){ return onFail(); }
    
    // document elements
    document.getElementById("movieImage").src = imageUrl;
    document.getElementById("movieTitle").innerText = title
    document.getElementById("movieYear").innerText = year

    // form element
    document.getElementById("movieTitleForm").value = title
    document.getElementById("movieYearForm").value = year
    document.getElementById("movieTMDB_Id").value = tmdbId
    document.getElementById("movieImageUrl").value = imageUrl

    document.getElementById("requestForm").action = API_URL + "/request"
}

onPageLoad()

