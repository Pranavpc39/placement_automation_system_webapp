export default () => {
    if(window.location.hostname === "pas.onrender.com") {
        return "https://api-pas.onrender.com"
    }
    else {
        return "http://localhost:5001"
    }
}