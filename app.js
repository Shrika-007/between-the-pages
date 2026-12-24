
// Get elements from HTML
const bookForm = document.getElementById("bookForm");
const bookList = document.getElementById("bookList");

// Load previously saved books
let books = JSON.parse(localStorage.getItem("books")) || [];

// Display books
function displayBooks() {
    bookList.innerHTML = "";

    books.forEach(function(book) {
        const card = document.createElement("div");
        card.className = "book-card";

        const title = document.createElement("h3");
        title.textContent = book.title;

        const author = document.createElement("p");
        author.textContent = "By " + book.author;

        const description = document.createElement("p");
        description.textContent = book.description;

        const genre = document.createElement("p");
        genre.textContent = "Genres: " + book.genre.join(", ");

        const status = document.createElement("p");
        status.textContent = "Status: " + book.status;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            books = books.filter(function(b) {
                return b.id !== book.id;
            });

            saveBooks();
            displayBooks();
        });

        card.append(title, author, description, genre, status, deleteButton);
        bookList.appendChild(card);
    });
}

// Save books in Local Storage
function saveBooks() {
    localStorage.setItem("books", JSON.stringify(books));
}

// Add a new book
bookForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const newBook = {
        id: crypto.randomUUID(),
        title: document.getElementById("title").value.trim(),
        author: document.getElementById("author").value.trim(),
        description: document.getElementById("description").value.trim(),
        genre: document.getElementById("genre").value
            .split(",").map(g => g.trim()).filter(Boolean),
        moods: document.getElementById("moods").value
            .split(",").map(m => m.trim()).filter(Boolean),
        status: document.getElementById("status").value,
        rating: null
    };

    books.push(newBook);

    saveBooks();
    displayBooks();

    bookForm.reset();
});

// Display existing books when page loads
displayBooks();
