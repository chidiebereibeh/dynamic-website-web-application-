
// Selects all navigation links using document.querySelectorAll(".nav-link").
 
const navlinks = document.querySelectorAll(".nav-link");

// Retrieves the current URL path (excluding the domain) and extracts the last segment.
const currentPath = window.location.pathname.split("/").pop();

// Loops through each navigation link to check if its href matches the current path.
// If a match is found, the "active" class is added to highlight the active link.
navlinks.forEach(link => {
    if (link.getAttribute("href") === currentPath) {
        link.classList.add("active");
    }
});

// Fetch posts from API

// Selects the container where posts will be displayed.
//Selects elements for showing loading status and error messages.
const postsContainer = document.getElementById("posts-container");
const loading = document.getElementById("loading");
const error = document.getElementById("error");

// Modal elements

// uses DOM to Retrieve all modal elements used for displaying user profile details.
const userModal = document.getElementById("user-modal");
const userName = document.getElementById("user-name");
const userEmail = document.getElementById("user-email");
const userAddress = document.getElementById("user-address");
const userPhone = document.getElementById("user-phone");
const userCompany = document.getElementById("user-company");
// global variables 
// users: Stores user data locally.
// currentPage: Tracks the current page for pagination.
// usersCache: Caches user data to avoid redundant API requests.
let users = [];
let currentPage = 1;
const usersCache = {};

// Fetch API data with error handling
// Uses fetch() to retrieve data asynchronously.
// Throws an error if the request fails.
//Calls showError() to display an error message in case of failure.
const fetchData = async (url) => {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("API request failed");
        return await response.json();
    } catch (err) {
        console.error(err);
        showError("Failed to load data. Please try again.");
        return null;
    }
};

// Display error message
const showError = (message) => {
    error.textContent = message;
    error.style.display = "block";
};

// Fetch and cache user data

//Checks if user data is already cached.
//If not, fetches user data from an API and stores it in usersCache.
//Returns cached user data if available
const getUser = async (userId) => {
    if (!usersCache[userId]) {
        const user = await fetchData(`https://dummyjson.com/users/${userId}`);
        if (user) usersCache[userId] = user;
    }
    return usersCache[userId];
};

// Display user profile in modal

//Fetches user data and updates modal elements with user details.
//Saves the user data in localStorage for persistence
    const openUserModal = async (userId) => {
    const user = await getUser(userId);
    if (user) {
        userName.textContent = user.firstName || user.username;
        userEmail.textContent = user.email;
        userAddress.textContent = user.address.city;
        userPhone.textContent = user.phone;
        userCompany.textContent = user.company.name;
        userModal.style.display = "flex";

        users.push(user);
        localStorage.setItem('users', JSON.stringify(users));
    }
};

// Close modal
//Hides the modal when called
const closeModal = () => {
    userModal.style.display = "none";
};

// Fetch and display posts

//fetchAPI(url): Generic function to fetch data.
//fetchPosts(page): Fetches a list of posts with pagination.
//fetchUser(userId): Fetches username of a specific user.
//fetchComments(postId): Fetches comments for a given post.

const postsPerPage = 5; // number of pages per screen

async function fetchAPI(url) {
    const response = await fetch(url);
    return response.json();
}

async function fetchPosts(page = 1) {
    const { posts } = await fetchAPI(`https://dummyjson.com/posts?limit=${postsPerPage}&skip=${(page - 1) * postsPerPage}`);
    return posts;
}

async function fetchUser(userId) {
    const { username } = await fetchAPI(`https://dummyjson.com/users/${userId}`);
    return username;
}

async function fetchComments(postId) {
    const { comments } = await fetchAPI(`https://dummyjson.com/comments/post/${postId}`);
    return comments;
}

   // DISPLAY POST WITH COMMENTS
  // Fetches posts, usernames, and comments.
   //Dynamically creates HTML elements for displaying posts.
//Attaches event listeners to user links for modal display.

async function displayPosts() {
    const posts = await fetchPosts(currentPage);

    for (const post of posts) {
        const username = await fetchUser(post.userId);
        const comments = await fetchComments(post.id);

        // Create post element
        const postElement = document.createElement("div");
        postElement.classList.add("post");

        // Title
        const titleElement = document.createElement("h2");
        titleElement.textContent = post.title;
        postElement.appendChild(titleElement);

        // Body
        const bodyElement = document.createElement("p");
        bodyElement.textContent = post.body;
        postElement.appendChild(bodyElement);

        // User link
        const userLink = document.createElement("a");
        userLink.classList.add("username");
        userLink.href = "#";
        userLink.dataset.userId = post.userId;
        userLink.textContent = `Posted by: ${username}`;
        userLink.addEventListener("click", (event) => {
            event.preventDefault();
            openUserModal(post.userId);
        });
        postElement.appendChild(userLink);

        // Tags
        const tagsElement = document.createElement("div");
        tagsElement.classList.add("tags");
        tagsElement.textContent = `Tags: ${post.tags.join(", ")}`;
        postElement.appendChild(tagsElement);

        // Reactions (Displaying only)
        const reactionsElement = document.createElement("div");
        reactionsElement.classList.add("reactions");
        reactionsElement.textContent = `Likes: ${post.reactions.likes} | Dislikes: ${post.reactions.dislikes}`;
        postElement.appendChild(reactionsElement);

        // Comments
        const commentsContainer = document.createElement("div");
        commentsContainer.classList.add("comments");

        const commentsTitle = document.createElement("h4");
        commentsTitle.textContent = "Comments:";
        commentsContainer.appendChild(commentsTitle);

        comments.forEach(comment => {
            const commentElement = document.createElement("p");
            commentElement.innerHTML = `<strong>${comment.user.username}:</strong> ${comment.body}`;
            commentsContainer.appendChild(commentElement);
        });

        postElement.appendChild(commentsContainer);

        // Append post to container
        postsContainer.appendChild(postElement);
    }
}


// Infinite scrolling

// fuction that Detects when the user scrolls near the bottom and loads more posts.
window.addEventListener("scroll", () => {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500) {
        displayPosts();
    }
});

// Initial load
displayPosts();

// Contact section validation

//Ensures correct name, email, and checkbox inputs before allowing form submission.
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const confirmCheckbox = document.getElementById("confirm");
const sendBtn = document.getElementById("sendBtn");

// Error message elements
const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const confirmError = document.getElementById("confirmError");

// Validate name (no numbers)
const validateName = () => {
    const nameValue = nameInput.value.trim();
    const nameRegex = /^[A-Za-z\s]+$/; // checks the reqired chracter input

    if (!nameValue) {
        nameError.textContent = "Name is required.";
        nameError.style.display = "block";
        return false;
    } else if (!nameRegex.test(nameValue)) {
        nameError.textContent = "Name cannot contain numbers.";
        nameError.style.display = "block";
        return false;
    } else {
        nameError.style.display = "none";
        return true;
    }
};

// Validate email
const validateEmail = () => {
    const emailValue = emailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailValue) {
        emailError.textContent = "Email is required.";
        emailError.style.display = "block";
        return false;
    } else if (!emailRegex.test(emailValue)) {
        emailError.textContent = "Please enter a valid email.";
        emailError.style.display = "block";
        return false;
    } else {
        emailError.style.display = "none";
        return true;
    }
};

// Validate checkbox
const validateCheckbox = () => {
    if (!confirmCheckbox.checked) {
        confirmError.textContent = "You must confirm to send.";
        confirmError.style.display = "block";
        return false;
    } else {
        confirmError.style.display = "none";
        return true;
    }
};

// Enable or disable send button
const toggleSendButton = () => {
    sendBtn.disabled = !(validateName() && validateEmail() && validateCheckbox());
};

// Event listeners for validation
nameInput.addEventListener("input", toggleSendButton);
emailInput.addEventListener("input", toggleSendButton);
confirmCheckbox.addEventListener("change", toggleSendButton);

// Form submission handling
document.getElementById("contactForm").addEventListener("submit", (e) => {
    e.preventDefault();

    if (validateName() && validateEmail() && validateCheckbox()) {
        alert("Form submitted successfully!");
    } else {
        alert("Please fill out the form correctly.");
    }
})