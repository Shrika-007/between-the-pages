// Get elements from HTML
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");
const bookList = document.getElementById("bookList");
const bookSearch = document.getElementById("bookSearch");
const statusFilter = document.getElementById("statusFilter");
const sortBooks = document.getElementById("sortBooks");

const bookDetails = document.getElementById("bookDetails");
const closeDetails = document.getElementById("closeDetails");

const detailTitle = document.getElementById("detailTitle");
const detailAuthor = document.getElementById("detailAuthor");
const detailGenre = document.getElementById("detailGenre");
const detailPublished = document.getElementById("detailPublished");
const detailPages = document.getElementById("detailPages");
const detailDescription = document.getElementById("detailDescription");
// Natural language recommendation elements
const preferenceInput = document.getElementById("preferenceInput");
const collectionResults = document.getElementById("collectionResults");
const discoveryResults = document.getElementById("discoveryResults");
// Load previously saved books
let books = JSON.parse(localStorage.getItem("books")) || [];


// Save books in Local Storage
function saveBooks() {
    localStorage.setItem("books", JSON.stringify(books));
}

// Display books in the bookshelf
function displayBooks() {
    if (!bookList) return;

    bookList.innerHTML = "";

    if (books.length === 0) {
        bookList.textContent = "Your bookshelf is empty. Discover a book to get started!";
        return;
    }

    const searchText = bookSearch ? bookSearch.value.toLowerCase().trim() : "";
    const selectedStatus = statusFilter ? statusFilter.value : "All";

    const filteredBooks = books.filter(function(book) {
        const matchesSearch =
            book.title.toLowerCase().includes(searchText) ||
            book.author.toLowerCase().includes(searchText);

        const matchesStatus =
            selectedStatus === "All" || book.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    // Sort the filtered books
    if (sortBooks) {
        if (sortBooks.value === "az") {
            filteredBooks.sort(function(a, b) {
                return a.title.localeCompare(b.title);
            });
        }

        else if (sortBooks.value === "newest") {
            filteredBooks.sort(function(a, b) {
                return (b.addedAt || 0) - (a.addedAt || 0);
            });
        }

        else if (sortBooks.value === "oldest") {
            filteredBooks.sort(function(a, b) {
                return (a.addedAt || 0) - (b.addedAt || 0);
            });
        }
    }

    filteredBooks.forEach(function(book) {
        const card = document.createElement("div");
        card.className = "book-card bookshelf-card";

        let cover;

        if (book.cover) {
            cover = document.createElement("img");
            cover.src = book.cover;
            cover.alt = "Cover of " + book.title;
        } else {
            cover = document.createElement("div");
            cover.className = "book-cover-placeholder";
            cover.textContent = "No cover";
        }

        const title = document.createElement("h3");
        title.textContent = book.title;

        const author = document.createElement("p");
        author.textContent = "By " + book.author;

        const statusSelect = document.createElement("select");
        ["Want to Read", "Currently Reading", "Read"].forEach(function(optionText) {
            const option = document.createElement("option");
            option.value = optionText;
            option.textContent = optionText;

            if (book.status === optionText) {
                option.selected = true;
            }

            statusSelect.appendChild(option);
        });

        statusSelect.addEventListener("change", function() {
            book.status = statusSelect.value;
            saveBooks();
            displayBooks();
        });

        const genre = document.createElement("p");
        genre.textContent = "Genres: " +
            (book.genre || []).join(", ");

        const detailsButton = document.createElement("button");
        detailsButton.textContent = "View Details";

        detailsButton.addEventListener("click", function() {
            detailTitle.textContent = book.title;
            detailAuthor.textContent = "By " + book.author;
            detailGenre.textContent = "Genres: " + (book.genre || []).join(", ");
            detailPublished.textContent = "Published: " + (book.publishedDate || "Unknown");
            detailPages.textContent = "Pages: " + (book.pageCount || "Unknown");
            detailDescription.textContent = book.description || "No description available.";

            bookDetails.classList.add("show");
        });
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            books = books.filter(function(b) {
                return b.id !== book.id;
            });

            saveBooks();
            displayBooks();
        });

        card.append(cover, title, author, genre, statusSelect, detailsButton, deleteButton);
        bookList.appendChild(card);
    });
}


// Search results disappear when the search field is cleared
if (searchInput && searchResults) {
    searchInput.addEventListener("input", function() {
        if (searchInput.value.trim() === "") {
            searchResults.innerHTML = "";
        }
    });
}


// Search for books using Google Books API
if (searchForm) {
    searchForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const query = searchInput.value.trim();

        searchResults.textContent = "Searching...";

        try {
            const response = await fetch(
                `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=10&key=${GOOGLE_BOOKS_API_KEY}`
            );

            if (!response.ok) {
                throw new Error("HTTP error: " + response.status);
            }

            const data = await response.json();

            searchResults.innerHTML = "";

            if (!data.items || data.items.length === 0) {
                searchResults.textContent = "No books found.";
                return;
            }

            data.items.forEach(function(item) {
                const book = item.volumeInfo;

                const card = document.createElement("div");
                card.className = "search-result";

                const cover = document.createElement("img");
                cover.src = book.imageLinks?.thumbnail?.replace(/^http:/, "https:") || "";
                cover.alt = "Book cover";

                const info = document.createElement("div");
                info.className = "search-result-info";

                const title = document.createElement("h3");
                title.textContent = book.title || "Untitled";

                const author = document.createElement("p");
                author.textContent = "By " +
                    (book.authors || ["Unknown author"]).join(", ");

                const description = document.createElement("p");
                description.textContent =
                    book.description || "No description available.";

                const statusSelect = document.createElement("select");

                ["Want to Read", "Currently Reading", "Read"].forEach(function(status) {
                    const option = document.createElement("option");
                    option.value = status;
                    option.textContent = status;
                    statusSelect.appendChild(option);
                });

                const addButton = document.createElement("button");
                addButton.textContent = "Add to My Bookshelf";

                addButton.addEventListener("click", function() {
                    const alreadyAdded = books.some(function(savedBook) {
                        return savedBook.googleId === item.id;
                    });

                    if (alreadyAdded) {
                        alert("This book is already in your bookshelf!");
                        return;
                    }

                    const newBook = {
                        id: crypto.randomUUID(),
                        googleId: item.id,
                        title: book.title || "Untitled",
                        author: (book.authors || ["Unknown author"]).join(", "),
                        description: book.description || "",
                        genre: book.categories || [],
                        cover: book.imageLinks?.thumbnail?.replace(/^http:/, "https:") || "",
                        publishedDate: book.publishedDate || "",
                        pageCount: book.pageCount || null,
                        status: statusSelect.value,
                        rating: null,
                        addedAt: Date.now()
                    };

                    books.push(newBook);

                    saveBooks();

                    addButton.textContent = "Added!";
                    addButton.disabled = true;
                });

                info.append(title, author, description, statusSelect, addButton);
                card.append(cover, info);
                searchResults.appendChild(card);
            });

        } catch (error) {
            searchResults.textContent = error.message;
            console.error(error);
        }
    });
}

// Display saved books if this is the bookshelf page
if (bookList) {
    displayBooks();
}
// Update bookshelf when search or filter changes
if (bookSearch) {
    bookSearch.addEventListener("input", displayBooks);
}

if (statusFilter) {
    statusFilter.addEventListener("change", displayBooks);
}

if (sortBooks) {
    sortBooks.addEventListener("change", displayBooks);
}
if (closeDetails) {
    closeDetails.addEventListener("click", function() {
        bookDetails.classList.remove("show");
    });
}// Natural language recommendation engine

// Categories and tropes we can recognise

const preferenceKeywords = {
    fantasy: ["fantasy", "magical", "magic", "mythical, mythology"],
    romance: ["romance", "romantic"],
    mystery: ["mystery", "detective"],
    thriller: ["thriller", "suspense"],
    historical: ["historical fiction", "historical"],
    scienceFiction: ["science fiction", "sci-fi", "dystopian"],
    yearning: ["yearning", "longing", "pining"],
    enemiesToLovers: ["enemies to lovers"],
    morallyGrey: ["morally grey", "morally gray", "antihero", "anti-hero"],
    slowBurn: ["slow burn", "slow-burn"],
    happyEnding: ["happy ending", "happily ever after", "hea"]
};


// Extract requested preferences

function understandPreferences(text) {
    const request = text.toLowerCase();
    const preferences = [];

    Object.keys(preferenceKeywords).forEach(function(category) {
        const matched = preferenceKeywords[category].some(function(keyword) {
            return request.includes(keyword);
        });

        if (matched) {
            preferences.push(category);
        }
    });

    return preferences;
}


// Check whether a book matches the request

function calculateMatch(book, preferences) {

    const bookGenres = (book.genre || [])
        .join(" ")
        .toLowerCase();

    const bookDescription = (
        (book.description || "") + " " +
        (book.title || "")
    ).toLowerCase();

    // These preferences must match actual book categories
    const genreCategories = [
        "fantasy",
        "romance",
        "mystery",
        "thriller",
        "historical",
        "scienceFiction"
    ];

    let score = 0;
    let matchedPreferences = [];

    preferences.forEach(function(category) {

        let matched = false;

        if (genreCategories.includes(category)) {

            // Check genre metadata only
            const keywords = preferenceKeywords[category];

            matched = keywords.some(function(keyword) {
                return bookGenres.includes(keyword.toLowerCase());
            });

        } else {

            // Check description for moods and tropes
            const keywords = preferenceKeywords[category];

            matched = keywords.some(function(keyword) {
                return bookDescription.includes(keyword);
            });

        }

        if (matched) {
            score++;
            matchedPreferences.push(category);
        }

    });

    return {
        score: score,
        matchedPreferences: matchedPreferences
    };
}

// Display matching books
function displayRecommendations(results, container) {

    container.innerHTML = "";

    if (results.length === 0) {
        container.textContent =
            "No strong matches found. Try adjusting your preferences or adding more books.";
        return;
    }

    results.forEach(function(result) {

        const book = result.book;

        const card = document.createElement("div");
        card.className = "recommendation-card";

        if (book.cover) {
            const cover = document.createElement("img");
            cover.src = book.cover;
            cover.alt = "Cover of " + book.title;
            cover.className = "recommendation-cover";
            card.appendChild(cover);
        }

        const info = document.createElement("div");
        info.className = "recommendation-info";

        const title = document.createElement("h3");
        title.textContent = book.title;

        const author = document.createElement("p");
        author.textContent = "By " + book.author;

        const genre = document.createElement("p");
        genre.textContent = "Genres: " +
            (book.genre || []).join(", ");

        const description = document.createElement("p");
        description.textContent =
            book.description || "No description available.";

        const match = document.createElement("p");
        match.className = "match-reason";
        match.textContent =
            "Matched preferences: " +
            result.matchedPreferences.join(", ");

        info.append(title, author, genre, description, match);
        card.appendChild(info);
        container.appendChild(card);
    });
}


// Run recommendations

if (recommendButton && preferenceInput) {

    recommendButton.addEventListener("click", function() {

        const request = preferenceInput.value.trim();

        if (!request) {
            alert("Please describe what you want to read!");
            return;
        }

        const preferences = understandPreferences(request);

        const matchingBooks = books
        .map(function(book) {
            const match = calculateMatch(book, preferences);

            return {
                book: book,
                score: match.score,
                matchedPreferences: match.matchedPreferences
            };
        })
        .filter(function(result) {
            // Every recognised preference must match
            return preferences.length > 0 &&
                result.score === preferences.length;
        })
        .sort(function(a, b) {
            return b.score - a.score;
        });

        displayRecommendations(matchingBooks, collectionResults);

        discoveryResults.textContent =
            "New book discovery will be connected next.";

    });

}