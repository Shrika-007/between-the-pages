// Get elements from HTML
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");
const bookList = document.getElementById("bookList");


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

    books.forEach(function(book) {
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

        const status = document.createElement("p");
        status.textContent = "Status: " + book.status;

        const genre = document.createElement("p");
        genre.textContent = "Genres: " +
            (book.genre || []).join(", ");

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            books = books.filter(function(b) {
                return b.id !== book.id;
            });

            saveBooks();
            displayBooks();
        });

        card.append(cover, title, author, genre, status, deleteButton);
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
                        rating: null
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
