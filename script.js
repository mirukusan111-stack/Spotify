git     let currfolder = "";
      let songs = [];

async function getsongs(folder) {
     currfolder = folder;
      songs = [];
    let a = await fetch(`http://127.0.0.1:5500/${currfolder}`);
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;

    let as = div.getElementsByTagName("a");


    for (let i = 0; i < as.length; i++) {
        const element = as[i];

        if (element.href.endsWith(".mp3")) {
           songs.push(decodeURIComponent(element.href.split("/").pop()));
        }
    }

    return songs;
}

const currentSong = new Audio();

   // Song duration
    /*currentSong.addEventListener("loadedmetadata", () => {
        console.log("Duration:", currentSong.duration);
    });*/

      function formatTime(seconds) {
    seconds = Math.floor(seconds);

    let minutes = Math.floor(seconds / 60);
    let remainingSeconds = seconds % 60;

    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function playMusic(track, pause = false) {

    if (currentSong.src.includes(track) && !currentSong.paused) {
        return;
    }
    
    currentSong.src = `${currfolder}${track}`;

    document.querySelector(".abtsong").innerHTML =
        track.replaceAll("%20", " ").split(".mp3")[0];
  


    document.querySelector(".songinfo").innerHTML =
        track.replaceAll("%20", " ").split(".mp3")[0] + "<br>Shyam";

    if (!pause) {
        currentSong.play();
        document.getElementById("play").src = "pause2.svg";
        document.getElementById("play2").src = "pause.svg";
    }
}

async function displayAlbums() {
    let a = await fetch("http://127.0.0.1:5500/songs/");
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;

    let cardContainer = document.querySelector(".card-container");

    for (let anchor of div.getElementsByTagName("a")) {

        if (anchor.href.includes("/songs/")) {

            let folder = anchor.href.split("/").slice(-2)[1];

            let a = await fetch(`http://127.0.0.1:5500/songs/${folder}/info.json`);
            let response = await a.json();

            cardContainer.innerHTML += `
            <div class="card" data-folder="${folder}">
                <div class="play-button">
                    <svg xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="white">
                        <path d="M8 5v14l11-7z"/>
                    </svg>
                </div>

                <img src="/songs/${folder}/cover.jpg" alt="${response.title}">
                <h2>${response.title}</h2>
                <p>${response.Description}</p>
            </div>`;
        }
    }

    // Attach listeners AFTER cards are created
    
    //Load the playlist whenever a card is clicked
    document.querySelectorAll(".card").forEach(card => {
        card.addEventListener("click", async () => {
            let folder = card.dataset.folder;

            console.log("Loading:", folder);

            songs = await getsongs(`songs/${folder}`);
            playmusic(songs[0]);
        });
    });
}



async function main() {

    // Get the list of all songs from the server
    await getsongs("songs/Prabhas Hits/");
    //console.log(songs);
    playMusic(songs[0],true); // Play the first song by default

    // Display the songs in the UI
    let songUl = document.querySelector(".songlist").getElementsByTagName("ul")[0];
    songUl.innerHTML = ""; // Clear existing songs

    // Display All the Albums
        await displayAlbums();

    for (let song of songs) {
        songUl.innerHTML += `
        <li data-track="${song}">
            <img src="music.svg" alt="Music Icon" width="20px" height="20px" class="invert">

            <div class="songinfo">
                <div>${song.replaceAll("%20", " ")}</div>
                <div>Shyam</div>
            </div>

            <div class="playnow">
                <span>Play Now</span>
                <img src="play2.svg" alt="Play Icon" width="40px" height="40px" class="invert">
            </div>
        </li>`;
    }

    // Attach click events AFTER songs are added
    Array.from(songUl.getElementsByTagName("li")).forEach((e) => {
        e.addEventListener("click", () => {
            let track = e.dataset.track;
            //console.log(track);
            playMusic(track);
        });
    });


    // Play / Pause button
  const play = document.getElementById("play"); // or your selector

play.addEventListener("click", () => {
    if (currentSong.paused) {
        currentSong.play();
        play.src = "pause2.svg";
        document.getElementById("play2").src = "pause.svg";
    } else {
        currentSong.pause();
        play.src = "play.svg";
        document.getElementById("play2").src = "play2.svg";
    }
});

currentSong.addEventListener("timeupdate", () => {
    let percent = (currentSong.currentTime / currentSong.duration) * 100;
    document.querySelector(".circle").style.left = percent + "%";
        document.querySelector(".songtime").innerHTML =
        `${formatTime(currentSong.currentTime)} / ${formatTime(currentSong.duration)}`;
})

//Add an event listener to seekbar
document.querySelector(".seekbar").addEventListener("click", (e) => {
    document.querySelector(".circle").style.left = (e.offsetX / e.target.getBoundingClientRect().width) * 100 + "%";
    currentSong.currentTime = (e.offsetX / e.target.getBoundingClientRect().width) * currentSong.duration;
});

document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
});

document.querySelector(".close").addEventListener("click",() => {
    document.querySelector(".left").style.left = "-100%";
})

// Add an event listner for previous and next
document.querySelector(".prev").addEventListener("click",() =>
{
let currentTrack = decodeURIComponent(
    currentSong.src.split("/").pop()
);

let index = songs.indexOf(currentTrack);
if (index > 0) {
    playMusic(songs[index - 1]);
}
});
document.querySelector(".next").addEventListener("click",() =>
{
 let currentTrack = decodeURIComponent(
    currentSong.src.split("/").pop()
);
   let index = songs.indexOf(currentTrack);

if (index < songs.length - 1) {
    playMusic(songs[index + 1]);
}
});

/*document.getElementById("volumeimg").addEventListener("click", () => {
    let volumeSlider = document.querySelector("#volumeSlider");

    if (getComputedStyle(volumeSlider).display === "none") {
        volumeSlider.style.display = "block";
    } else {
        volumeSlider.style.display = "none";
    }
});*/

document.getElementById("volumeSlider").addEventListener("input", (e) => {
    currentSong.volume = e.target.value / 100;
});
 

// for loading playist
function renderSongs() {
    let songUl = document.querySelector(".songlist ul");

    songUl.innerHTML = "";

   for (let song of songs) {
    songUl.innerHTML += `
    <li data-track="${song}">
        <img src="music.svg" width="20" class="invert">

        <div class="songinfo">
            <div>${song}</div>
            <div>Shyam</div>
        </div>

        <div class="playnow">
            <span>Play Now</span>
            <img src="play2.svg" width="40" class="invert">
        </div>
    </li>`;
}

    Array.from(songUl.getElementsByTagName("li")).forEach((e) => {
        e.addEventListener("click", () => {
            playMusic(e.dataset.track);
        });
    });
}



//Load the playlist whenever a card is clicked
document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("click", async (e) => {

        let folder = e.currentTarget.dataset.folder;

        await getsongs(`songs/${folder}/`);

        renderSongs();

        playMusic(songs[0], true);
    });
});

document.querySelector("#volumeimg").addEventListener("click", (e) => {

    if (e.target.src.includes("volume.svg")) {

        e.target.src = e.target.src.replace("volume.svg", "mute.svg");

        currentSong.volume = 0;

        document.querySelector(".sound input").value = 0;

    } else {

        e.target.src = e.target.src.replace("mute.svg", "volume.svg");

        currentSong.volume = 1;

        document.querySelector(".sound input").value = 10;
    }

});
// Search Songs
document.querySelector("#searchbar").addEventListener("input", (e) => {
    let query = e.target.value;

    let filteredSongs = songs.filter(song =>
        song.toLowerCase().includes(query)
    );

    let songUl = document.querySelector(".songlist ul");
    songUl.innerHTML = "";

    filteredSongs.forEach(song => {
        songUl.innerHTML += `
        <li data-track="${song}">
            <img src="music.svg" width="20" class="invert">

            <div class="songinfo">
                <div>${song.replace(".mp3", "")}</div>
                <div>Shyam</div>
            </div>

            <div class="playnow">
                <span>Play Now</span>
                <img src="play2.svg" width="40" class="invert">
            </div>
        </li>`;
    });

    // Reattach click events
    document.querySelectorAll(".songlist li").forEach(li => {
        li.addEventListener("click", () => {
            playMusic(li.dataset.track);
        });
    });
});

document.querySelector("#search").addEventListener("click", () => {
    let searchBox = document.querySelector(".searchbox");
  

    if (searchBox.style.display === "none") {
        searchBox.style.display = "flex";
    } else {
        searchBox.style.display = "none";
    }
});

}


main();



