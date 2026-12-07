const DEV_API_URL = "http://127.0.0.1:5003"
const PROD_API_URL = "https://jellyfin-requester.sabrina.hackclub.app"
// use dev api url if hostname is 127.0.0.1 or localhost
let API_URL = (["127.0.0.1", "localhost"].indexOf(window.location.hostname) == -1) ? PROD_API_URL : DEV_API_URL
API_URL = PROD_API_URL
