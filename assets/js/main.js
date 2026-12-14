// [AI-Assisted: Claude (Anthropic) and ChatGPT]
// Quiz navigation, Bootstrap answer tiles, TVmaze search,
// randomized profiles, and explanations.

let selectedShow = null;
let currentProfile = null;
let currentQuestion = 0;
let searchController = null;

const questions = document.querySelectorAll("#quiz .question");

// [AI-Generated: ChatGPT]
// Generated sample reactions and personality descriptions
// for all six questions.
const reactionLines = [
    "Respect.",
    "We see you.",
    "Interesting choice.",
    "Noted.",
    "Bold.",
    "Honestly? Same."
];
const showDescriptions = {
    Comedy: [
        "You make awkward situations funny.",
        "You are the friend who always has a running joke."
    ],
    Drama: [
        "You turn a quick catch-up into a full debrief.",
        "You get emotionally invested in everyone's stories."
    ],
    Romance: [
        "You root for your friends like they are in a romantic comedy.",
        "You remember every detail of your friends' crushes."
    ],
    Crime: [
        "You ask follow-up questions before believing a story.",
        "You notice when someone's story does not add up."
    ],
    Fantasy: [
        "You turn ordinary plans into an adventure.",
        "You come up with the most imaginative plans in the group."
    ],
    General: [
        "You love familiar routines with your favorite people.",
        "You are always happy to revisit a favorite memory."
    ]
};

const colorDescriptions = {
    Pink: [
        "Your ideal Friday is a themed movie night.",
        "You make a regular hangout feel like an occasion."
    ],
    Blue: [
        "Your ideal Friday involves very few plans.",
        "You prefer a cozy night with your favorite people."
    ],
    Purple: [
        "Your ideal Friday involves starting a creative project.",
        "You would happily spend Friday rearranging your room."
    ],
    Green: [
        "Your ideal Friday starts with a walk outside.",
        "You like plans that leave room for a spontaneous detour."
    ],
    Yellow: [
        "You want a Friday night with plenty of laughter.",
        "You suggest a game whenever the conversation slows down."
    ],
    Red: [
        "Your ideal Friday includes being first on the dance floor.",
        "You want a night that gives you a story to tell tomorrow."
    ]
};

const dessertDescriptions = {
    Brownies: [
        "You bring snacks, even when nobody asks.",
        "You take dessert more seriously than dinner."
    ],
    Cookies: [
        "You always offer someone the last bite.",
        "You think baking counts as making plans."
    ],
    Candy: [
        "You keep a secret stash and only share it with people you trust.",
        "You cannot walk past a candy aisle without a detour."
    ],
    "Ice Cream": [
        "You always leave room for a treat.",
        "You turn a quick ice cream stop into a whole outing."
    ],
    Pie: [
        "You have strong opinions about family recipes.",
        "You think the best conversations happen around a kitchen table."
    ],
    Nothing: [
        "You skip dessert and then steal one bite from everyone else's.",
        "You would rather save room for the next plan."
    ]
};

const gameDescriptions = {
    Monopoly: [
        "You say it is just a game until someone buys your property.",
        "You negotiate like there is actual money involved."
    ],
    Clue: [
        "You quietly collect evidence while everyone else argues.",
        "You have a theory before anyone finishes explaining the situation."
    ],
    Scrabble: [
        "You are ready to defend a word nobody else has heard of.",
        "You keep the dictionary nearby just in case."
    ],
    Catan: [
        "You make alliances and immediately start negotiating.",
        "You have a backup plan for your backup plan."
    ],
    "Sorry!": [
        "You apologize while sending someone back to the start.",
        "You enjoy a little friendly chaos."
    ],
    Other: [
        "You are mostly at game night for the company.",
        "You are happy to learn the rules as you go."
    ]
};

const drinkDescriptions = {
    Coffee: [
        "You turn getting a drink into a necessary daily outing.",
        "You have a usual order and take it seriously."
    ],
    Tea: [
        "You like having a small ritual before starting your day.",
        "You make time for a quiet break."
    ],
    Water: [
        "You keep things simple and know what works for you.",
        "You probably have a favorite water bottle."
    ],
    Soda: [
        "You have strong opinions about which fountain drink tastes best.",
        "You believe a good drink improves any meal."
    ],
    Lemonade: [
        "You are ready to sit outside whenever the weather allows.",
        "You try to make an ordinary afternoon feel like summer."
    ],
    Other: [
        "You have a specific favorite that deserves its own menu option.",
        "You like doing things your own way."
    ]
};

const sportDescriptions = {
    Lacrosse: [
        "You bring energy to the group and expect everyone to keep up.",
        "You can turn a casual activity into a team competition."
    ],
    Soccer: [
        "You keep going even when the payoff takes a while.",
        "You appreciate a good assist as much as the final goal."
    ],
    Basketball: [
        "You are always ready for a quick rematch.",
        "You like a game where things can change in seconds."
    ],
    Football: [
        "You turn watching a game into an entire event.",
        "You have a strong opinion about the next play."
    ],
    Baseball: [
        "You can talk through a whole game one inning at a time.",
        "You stay patient until the big moment finally arrives."
    ],
    Volleyball: [
        "You are the first person cheering after a good play.",
        "You like knowing everyone has a part in the win."
    ],
    "Track and field": [
        "You care more about beating your own best time than anyone else's.",
        "You keep showing up for practice even when nobody is watching."
    ],
    Other: [
        "You are ready to explain why your sport deserves more attention.",
        "You have your own definition of a good competition."
    ],
    None: [
        "You are happy to support the team from the snack table.",
        "You care more about the company than the final score."
    ]
};

// A shorter way to find an element by ID.
function getElement(id) {
    return document.getElementById(id);
}

function randomItem(list) {
    let index = Math.floor(Math.random() * list.length);
    return list[index];
}

function chooseGenre(genres) {
    let priority = ["Comedy", "Drama", "Romance", "Crime", "Fantasy"];

    for (let i = 0; i < priority.length; i++) {
        if (genres.includes(priority[i])) {
            return priority[i];
        }
    }

    return "General";
}

// Build or update the segmented progress bars at the top of the quiz.
function updateProgressBars() {
    let bars = getElement("progressBars");

    if (bars.children.length !== questions.length) {
        bars.replaceChildren();

        for (let i = 0; i < questions.length; i++) {
            let segment = document.createElement("div");
            segment.className = "segment";
            bars.append(segment);
        }
    }

    Array.from(bars.children).forEach(function (segment, index) {
        segment.classList.toggle("done", index < currentQuestion);
        segment.classList.toggle("current", index === currentQuestion);
    });
}

// Show a one-line reaction after an answer is picked.
// The person moves on with the Next button.
function showReaction(answer) {
    getElement("reaction").textContent =
        answer + "? " + randomItem(reactionLines);
}

// Show the introduction, quiz, or results.
function showSection(sectionId) {
    getElement("intro").hidden = sectionId !== "intro";
    getElement("quiz").hidden = sectionId !== "quiz";
    getElement("results").hidden = sectionId !== "results";
}

// Move keyboard focus to a heading.
function focusHeading(heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus();
}

// Display one question.
function showQuestion(index, moveFocus) {
    currentQuestion = index;

    // Each question gets its own background color (see styles.css).
    getElement("quiz").dataset.q = String(currentQuestion);
    getElement("reaction").textContent = "";
    updateProgressBars();

    questions.forEach(function (question, questionIndex) {
        question.hidden = questionIndex !== currentQuestion;
    });

    getElement("questionProgress").textContent =
        "Question " + (currentQuestion + 1) + " of " + questions.length;

    getElement("backButton").hidden = currentQuestion === 0;

    let isLastQuestion = currentQuestion === questions.length - 1;

    getElement("nextButton").hidden = isLastQuestion;
    getElement("profileButton").hidden = !isLastQuestion;
    getElement("quizMessage").textContent = "";

    if (moveFocus) {
        focusHeading(getElement("questionHeading"));
    }
}

// Create Bootstrap answer tiles from the existing dropdown options.
// The dropdown retains the selected value for the profile logic.
function createAnswerTiles(selectId) {
    let select = getElement(selectId);
    let label = document.querySelector('label[for="' + selectId + '"]');

    let heading = document.createElement("h3");
    heading.id = selectId + "Heading";
    heading.className = label.className;
    // innerHTML keeps the <br> line break. textContent dropped it, which
    // joined the words ("yourfavorite").
    heading.innerHTML = label.innerHTML.trim();

    label.replaceWith(heading);
    select.setAttribute("aria-labelledby", heading.id);

    let grid = document.createElement("div");
    grid.className = "row g-3 answer-grid";
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-labelledby", heading.id);
    grid.dataset.selectId = selectId;

    Array.from(select.options).forEach(function (option) {
        if (option.value === "") {
            return;
        }

        let column = document.createElement("div");
        column.className = "col-6 col-sm-4";

        let button = document.createElement("button");
        button.type = "button";
        button.className = "btn answer-tile w-100 h-100";
        button.dataset.value = option.value;
        button.setAttribute(
            "aria-pressed",
            String(select.value === option.value)
        );

        if (selectId === "color") {
            button.classList.add("color-tile");
            button.dataset.color = option.value;
        }

        // Photo tiles: the option's data-image attribute holds the picture.
        // Options without one (like "Other") stay plain tiles.
        if (option.dataset.image) {
            button.classList.add("photo-tile");
            button.style.backgroundImage =
                "url('" + option.dataset.image + "')";
        }

        let text = document.createElement("span");
        text.className = "tile-label";
        text.textContent = option.textContent;

        let check = document.createElement("span");
        check.className = "selection-check";
        check.textContent = "✓";
        check.setAttribute("aria-hidden", "true");

        button.append(text, check);

        button.addEventListener("click", function () {
            select.value = option.value;

            grid.querySelectorAll("button").forEach(function (otherButton) {
                otherButton.setAttribute("aria-pressed", "false");
            });

            button.setAttribute("aria-pressed", "true");
            getElement("quizMessage").textContent = "";

            // React to the answer. Next moves on.
            showReaction(option.textContent.trim());
        });

        column.append(button);
        grid.append(column);
    });

    select.after(grid);

    // Validate these answers ourselves because the dropdown is hidden.
    select.required = false;
    select.hidden = true;
}

[
    "color",
    "dessert",
    "boardGame",
    "drink",
    "sport"
].forEach(createAnswerTiles);

// Handle validation ourselves so hidden questions do not block navigation.
getElement("quizForm").noValidate = true;

// Check one question before moving forward.
function validateQuestion(index) {
    if (index === 0) {
        if (selectedShow === null) {
            getElement("quizMessage").textContent =
                "Search for a show and select it before continuing.";

            getElement("showSearch").focus();
            return false;
        }

        return true;
    }

    let select = questions[index].querySelector("select");

    if (select.value === "") {
        getElement("quizMessage").textContent =
            "Choose an answer before continuing.";

        let firstTile = questions[index].querySelector(".answer-tile");

        if (firstTile) {
            firstTile.focus();
        }

        return false;
    }

    return true;
}

// Start the quiz.
getElement("startButton").addEventListener("click", function () {
    showSection("quiz");
    showQuestion(0, true);
});

// Next question.
getElement("nextButton").addEventListener("click", function () {
    if (!validateQuestion(currentQuestion)) {
        return;
    }

    if (currentQuestion < questions.length - 1) {
        showQuestion(currentQuestion + 1, true);
    }
});

// Previous question.
getElement("backButton").addEventListener("click", function () {
    if (currentQuestion > 0) {
        showQuestion(currentQuestion - 1, true);
    }
});

// Search TVmaze.
getElement("searchForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    let query = getElement("showSearch").value.trim();
    let message = getElement("searchMessage");
    let results = getElement("showResults");
    let searchButton = getElement("searchButton");

    if (query === "") {
        message.textContent = "Enter a show title first.";
        return;
    }

    // Cancel an earlier request if necessary.
    if (searchController) {
        searchController.abort();
    }

    let controller = new AbortController();
    searchController = controller;

    let timeout = setTimeout(function () {
        controller.abort();
    }, 12000);

    results.replaceChildren();
    results.className = "row g-2 mt-3";

    message.textContent = "Searching...";
    searchButton.disabled = true;

    try {
        let url =
            "https://api.tvmaze.com/search/shows?q=" +
            encodeURIComponent(query);

        let response = await fetch(url, {
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error("Search failed.");
        }

        let data = await response.json();

        // Ignore responses from a canceled or older search.
        if (searchController !== controller) {
            return;
        }

        message.textContent = data.length
            ? "Choose your show:"
            : "No shows found. Try another title.";

        data.slice(0, 6).forEach(function (item) {
            let show = item.show;

            let column = document.createElement("div");
            column.className = "col-12 col-sm-6";

            let button = document.createElement("button");
            button.type = "button";
            button.className =
                "btn show-choice w-100 h-100 text-start";

            let title = show.name;

            if (show.premiered) {
                title += " (" + show.premiered.slice(0, 4) + ")";
            }

            button.textContent = title;

            button.setAttribute(
                "aria-pressed",
                String(selectedShow !== null && selectedShow.id === show.id)
            );

            button.addEventListener("click", function () {
                selectedShow = show;

                results.querySelectorAll("button").forEach(function (otherButton) {
                    otherButton.setAttribute("aria-pressed", "false");
                });

                button.setAttribute("aria-pressed", "true");

                getElement("selectedShow").textContent =
                    "Selected show: " + show.name;

                getElement("quizMessage").textContent = "";

                // React to the answer. Next moves on.
                showReaction(show.name);
            });

            column.append(button);
            results.append(column);
        });
    } catch (error) {
        if (searchController === controller) {
            message.textContent =
                "Could not load shows. Check your connection and try again.";
        }
    } finally {
        clearTimeout(timeout);

        if (searchController === controller) {
            searchController = null;
            searchButton.disabled = false;
        }
    }
});

// Add a paragraph to the comparison area.
function addComparison(text) {
    let paragraph = document.createElement("p");
    paragraph.textContent = text;
    getElement("comparisonText").append(paragraph);
}

// [AI-Assisted: ChatGPT]
// Assisted with randomly selecting descriptions,
// preserving unchanged results, and comparing profiles.
// Generate the profile.
getElement("quizForm").addEventListener("submit", function (event) {
    event.preventDefault();

    // An early submission advances only one question.
    if (currentQuestion !== questions.length - 1) {
        getElement("nextButton").click();
        return;
    }

    // Verify all six answers before generating results.
    for (let i = 0; i < questions.length; i++) {
        let unanswered;

        if (i === 0) {
            unanswered = selectedShow === null;
        } else {
            unanswered =
                questions[i].querySelector("select").value === "";
        }

        if (unanswered) {
            showQuestion(i, false);
            validateQuestion(i);
            return;
        }
    }

    let color = getElement("color").value;
    let dessert = getElement("dessert").value;
    let boardGame = getElement("boardGame").value;
    let drink = getElement("drink").value;
    let sport = getElement("sport").value;

    let genre = chooseGenre(selectedShow.genres || []);
    let previousProfile = currentProfile;

    let sections = [
        {
            name: "Comfort show",
            answer: selectedShow.id,
            answerKey: "showId",
            resultKey: "friend",
            descriptions: showDescriptions[genre],
            resultId: "friendResult",
            explanationId: "showExplanation",
            explanation:
                "For " + selectedShow.name + ", we used the " + genre +
                " category. Our priority is Comedy, Drama, Romance, Crime, " +
                "then Fantasy. Other shows use General."
        },
        {
            name: "Color",
            answer: color,
            answerKey: "color",
            resultKey: "friday",
            descriptions: colorDescriptions[color],
            resultId: "fridayResult",
            explanationId: "colorExplanation",
            explanation:
                "You chose " + color +
                ", so we used the Friday-night descriptions assigned to that color."
        },
        {
            name: "Dessert",
            answer: dessert,
            answerKey: "dessert",
            resultKey: "habit",
            descriptions: dessertDescriptions[dessert],
            resultId: "habitResult",
            explanationId: "dessertExplanation",
            explanation:
                "You chose " + dessert +
                ", so we used the habits assigned to that dessert."
        },
        {
            name: "Board game",
            answer: boardGame,
            answerKey: "boardGame",
            resultKey: "game",
            descriptions: gameDescriptions[boardGame],
            resultId: "gameResult",
            explanationId: "gameExplanation",
            explanation:
                "Your board-game answer was " + boardGame +
                ", so we used the game-night descriptions assigned to that option."
        },
        {
            name: "Drink",
            answer: drink,
            answerKey: "drink",
            resultKey: "drinkText",
            descriptions: drinkDescriptions[drink],
            resultId: "drinkResult",
            explanationId: "drinkExplanation",
            explanation:
                "Your drink answer was " + drink +
                ", so we used the everyday-energy descriptions assigned to that option."
        },
        {
            name: "Sport",
            answer: sport,
            answerKey: "sport",
            resultKey: "sportText",
            descriptions: sportDescriptions[sport],
            resultId: "sportResult",
            explanationId: "sportExplanation",
            explanation:
                "Your sport answer was " + sport +
                ", so we used the competitive-side descriptions assigned to that option."
        }
    ];

    currentProfile = {};

    getElement("comparisonText").replaceChildren();
    getElement("comparison").hidden = previousProfile === null;

    let changed = false;

    sections.forEach(function (section) {
        let description;

        let sameAnswer =
            previousProfile &&
            previousProfile[section.answerKey] === section.answer;

        if (sameAnswer) {
            description = previousProfile[section.resultKey];
        } else {
            description = randomItem(section.descriptions);
        }

        currentProfile[section.answerKey] = section.answer;
        currentProfile[section.resultKey] = description;

        getElement(section.resultId).textContent = description;

        getElement(section.explanationId).textContent =
            section.explanation +
            (sameAnswer
                ? " We kept your previously selected sentence because this answer stayed the same."
                : " The site randomly selected one sentence from that list.");

        if (
            previousProfile &&
            previousProfile[section.answerKey] !== section.answer
        ) {
            addComparison(
                section.name +
                " — Before: " + previousProfile[section.resultKey] +
                " After: " + description
            );

            changed = true;
        }
    });

    getElement("answerSummary").textContent =
        selectedShow.name + " / " +
        color + " / " +
        dessert + " / " +
        boardGame + " / " +
        drink + " / " +
        sport;

    // Show the six answers as chips.
    getElement("answerChips").replaceChildren();

    [selectedShow.name, color, dessert, boardGame, drink, sport].forEach(
        function (label) {
            let chip = document.createElement("span");
            chip.className = "answer-chip";
            chip.textContent = label;
            getElement("answerChips").append(chip);
        }
    );

    if (previousProfile) {
        if (changed) {
            addComparison(
                "Only changed answers get a new random selection. " +
                "Different answers can sometimes produce the same sentence."
            );
        } else {
            addComparison(
                "Your answers stayed the same, so your profile did too."
            );
        }
    }

    getElement("explanation").hidden = true;
    getElement("explainButton").setAttribute("aria-expanded", "false");

    showSection("results");
    focusHeading(document.querySelector("#results h2"));
});

// Toggle the explanation.
getElement("explainButton").addEventListener("click", function () {
    let explanation = getElement("explanation");
    explanation.hidden = !explanation.hidden;

    this.setAttribute(
        "aria-expanded",
        String(!explanation.hidden)
    );
});

// Copy the result as text so it can be pasted into a chat.
getElement("copyButton").addEventListener("click", function () {
    let button = this;

    let text = [
        "My personality, apparently (based on basically nothing):",
        "",
        "- As a friend: " + getElement("friendResult").textContent,
        "- Ideal Friday: " + getElement("fridayResult").textContent,
        "- Signature habit: " + getElement("habitResult").textContent,
        "- On game night: " + getElement("gameResult").textContent,
        "- Everyday energy: " + getElement("drinkResult").textContent,
        "- Competitive side: " + getElement("sportResult").textContent
    ].join("\n");

    function showCopied(message) {
        button.textContent = message;

        setTimeout(function () {
            button.textContent = "Copy my result";
        }, 2000);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
            function () {
                showCopied("Copied!");
            },
            function () {
                showCopied("Could not copy");
            }
        );
    } else {
        showCopied("Could not copy");
    }
});

// Edit answers without clearing them.
getElement("changeButton").addEventListener("click", function () {
    showSection("quiz");
    showQuestion(0, true);
});

// Clear everything and return to the introduction.
getElement("restartButton").addEventListener("click", function () {
    if (searchController) {
        searchController.abort();
        searchController = null;
    }

    selectedShow = null;
    currentProfile = null;

    getElement("searchForm").reset();
    getElement("quizForm").reset();
    getElement("searchButton").disabled = false;

    document.querySelectorAll(".answer-tile").forEach(function (button) {
        button.setAttribute("aria-pressed", "false");
    });

    getElement("showResults").replaceChildren();
    getElement("selectedShow").textContent = "";
    getElement("searchMessage").textContent = "";
    getElement("quizMessage").textContent = "";

    getElement("explanation").hidden = true;
    getElement("comparison").hidden = true;
    getElement("comparisonText").replaceChildren();

    getElement("explainButton").setAttribute("aria-expanded", "false");

    showQuestion(0, false);
    showSection("intro");
    getElement("startButton").focus();
});

// Initial screen.
showSection("intro");
showQuestion(0, false);