
document.addEventListener("DOMContentLoaded", async () => {
  // =========================================
  // scholarpath - MAIN JAVASCRIPT
  // =========================================
  
  // 1. OPPORTUNITY INFORMATION - LOAD FROM DATABASE
  let opportunities = {};

  try {
    const response = await fetch(
      "http://localhost:3000/api/opportunities"
    );

    if (!response.ok) {
      throw new Error("Could not load opportunities.");
    }

    const opportunityData = await response.json();

    opportunityData.forEach(opportunity => {
      opportunities[opportunity.id] = opportunity;
    });

    console.log("ScholarPath opportunities loaded:", opportunities);

  } catch (error) {
    console.error("Could not load ScholarPath opportunities:", error);
  }


  // 2. RESOURCE INFORMATION
  const resources = {
    "scholarship-guide": {
      title: "Scholarship Application Guide",
      category: "Scholarship Guide",
      intro: "Learn the basic steps involved in finding and applying for scholarships.",
      content: `
        <h2>1. Research scholarship opportunities</h2>
        <p>Look for scholarships that match your academic level, interests, and eligibility.</p>
        <h2>2. Check the requirements</h2>
        <p>Read the eligibility criteria carefully. Different scholarships may have different requirements.</p>
        <h2>3. Prepare your documents</h2>
        <p>Common documents include academic transcripts, recommendation letters, identification documents, and personal statements.</p>
        <h2>4. Complete your application</h2>
        <p>Fill in the application form accurately and provide all requested information.</p>
        <h2>5. Submit before the deadline</h2>
        <p>Review your application and submit it before the official deadline.</p>
      `
    },

    "personal-statement": {
      title: "How to Write a Personal Statement",
      category: "Application Writing",
      intro: "A personal statement explains your interests, goals, experiences, and reasons for applying.",
      content: `
        <h2>1. Introduce yourself</h2>
        <p>Briefly explain your academic interests and what motivates you.</p>
        <h2>2. Explain your goals</h2>
        <p>Describe what you hope to achieve through the opportunity.</p>
        <h2>3. Share relevant experiences</h2>
        <p>Include school activities, projects, volunteering, or other experiences that demonstrate your interests and skills.</p>
        <h2>4. Explain why you are applying</h2>
        <p>Show why the opportunity is relevant to your goals.</p>
        <h2>5. Review your writing</h2>
        <p>Check your statement for clarity, grammar, and spelling before submitting it.</p>
      `
    },

    "online-learning": {
      title: "Online Learning Resources",
      category: "Learning",
      intro: "Discover ways to use online learning platforms to develop your knowledge and skills.",
      content: `
        <h2>What is online learning?</h2>
        <p>Online learning allows students to study using digital platforms and internet-based materials.</p>
        <h2>Benefits of online learning</h2>
        <ul>
          <li>Flexible learning schedules.</li>
          <li>Access to different subjects.</li>
          <li>Opportunities to develop new skills.</li>
          <li>Independent learning and research.</li>
        </ul>
        <h2>Tips for successful learning</h2>
        <p>Set a study schedule, choose reliable courses, take notes, and practise what you learn.</p>
      `
    },

    "academic-cv": {
      title: "Creating an Academic CV",
      category: "Career Preparation",
      intro: "An academic CV presents your education, achievements, skills, and relevant experiences.",
      content: `
        <h2>1. Contact information</h2>
        <p>Include your name and appropriate contact details.</p>
        <h2>2. Education</h2>
        <p>List your current or previous schools and relevant academic information.</p>
        <h2>3. Skills</h2>
        <p>Include relevant skills such as communication, teamwork, research, and digital skills.</p>
        <h2>4. Activities and experience</h2>
        <p>Mention school projects, volunteering, clubs, competitions, and other relevant activities.</p>
        <h2>5. Keep it organized</h2>
        <p>Use clear headings, consistent formatting, and accurate information.</p>
      `
    },

    "study-abroad": {
      title: "Guide to Studying Abroad",
      category: "Study Abroad",
      intro: "Understand some of the important things to research before planning to study in another country.",
      content: `
        <h2>1. Research universities</h2>
        <p>Compare institutions, academic programs, entry requirements, and application dates.</p>
        <h2>2. Explore funding</h2>
        <p>Research scholarships and other financial support options.</p>
        <h2>3. Understand admission requirements</h2>
        <p>Check academic qualifications, language requirements, and required documents.</p>
        <h2>4. Check official information</h2>
        <p>Use official university and government websites for accurate information about applications and student arrangements.</p>
      `
    },

    "career-planning": {
      title: "Career Planning for Students",
      category: "Career Guidance",
      intro: "Career planning helps students explore their interests, develop skills, and make informed decisions about the future.",
      content: `
        <h2>1. Explore your interests</h2>
        <p>Think about the subjects and activities you enjoy.</p>
        <h2>2. Research career paths</h2>
        <p>Learn about different professions, their responsibilities, and the education they require.</p>
        <h2>3. Identify useful skills</h2>
        <p>Consider the academic, technical, and communication skills needed in your areas of interest.</p>
        <h2>4. Set achievable goals</h2>
        <p>Break larger goals into smaller steps that you can work toward.</p>
        <h2>5. Review your progress</h2>
        <p>Your interests can change as you gain new knowledge and experiences. Review your plans regularly.</p>
      `
    }
  };

  // 3. LOCAL STORAGE HELPERS
  function readStorage(key) {
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      return Array.isArray(stored) ? stored : [];
    } catch (error) {
      return [];
    }
  }

  function writeStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
      const characters = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      };
      return characters[character];
    });
  }

  // 4. MOBILE NAVIGATION
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      mainNav.classList.toggle("active");
      mainNav.classList.toggle("show-menu");
    });
  }

  // 5. OPPORTUNITY SEARCH
  const searchInput = document.getElementById("searchInput");
  const opportunityCards = document.querySelectorAll(".opportunity-card");

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const searchTerm = searchInput.value.toLowerCase().trim();

      opportunityCards.forEach(card => {
        const cardText = card.textContent.toLowerCase();
        card.style.display = cardText.includes(searchTerm) ? "" : "none";
      });
    });
  }

  
  // 6. SAVED OPPORTUNITIES - DATABASE CONNECTION

  let savedOpportunities = [];

  let clientId = localStorage.getItem("scholarPathClientId");

  if (!clientId) {
    clientId = crypto.randomUUID
      ? crypto.randomUUID()
      : "client-" + Date.now() + "-" + Math.random().toString(36).slice(2);

    localStorage.setItem("scholarPathClientId", clientId);
  }

  function getSavedOpportunities() {
    return savedOpportunities;
  }

  async function loadSavedOpportunities() {
    try {
      const response = await fetch(
        `http://localhost:3000/api/saved-opportunities?client_id=${encodeURIComponent(clientId)}`
      );

      if (!response.ok) {
        throw new Error("Could not load saved opportunities.");
      }

      savedOpportunities = await response.json();

    } catch (error) {
      console.error("Saved opportunities error:", error);
    }
  }

  function updateSaveButtons() {
    document.querySelectorAll(".save-button").forEach(button => {
      const name = button.dataset.name;

      const isSaved = savedOpportunities.some(
        item => item.name === name
      );

      button.textContent = isSaved ? "♥ Saved" : "♡ Save";
      button.classList.toggle("saved", isSaved);
    });
  }

  function getOpportunityIdByName(name) {
    const matchingEntry = Object.entries(opportunities).find(
      ([id, opportunity]) => opportunity.name === name
    );

    return matchingEntry ? matchingEntry[0] : "";
  }

  document.querySelectorAll(".save-button").forEach(button => {
    button.addEventListener("click", async () => {
      const name = button.dataset.name;
      const opportunityId = getOpportunityIdByName(name);

      if (!opportunityId) {
        alert("Could not identify this opportunity.");
        return;
      }

      const isSaved = savedOpportunities.some(
        item => item.id === opportunityId
      );

      button.disabled = true;

      try {
        let response;

        if (isSaved) {
          response = await fetch(
            `http://localhost:3000/api/saved-opportunities/${encodeURIComponent(opportunityId)}?client_id=${encodeURIComponent(clientId)}`,
            { method: "DELETE" }
          );
        } else {
          response = await fetch(
            "http://localhost:3000/api/saved-opportunities",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                opportunity_id: opportunityId,
                client_id: clientId
              })
            }
          );
        }

        if (!response.ok) {
          throw new Error("Could not update saved opportunities.");
        }

        await loadSavedOpportunities();
        updateSaveButtons();
        updateDashboard();

      } catch (error) {
        console.error("Save error:", error);
        alert("Could not update your saved opportunities. Please try again.");
      } finally {
        button.disabled = false;
      }
    });
  });

  // 7. DASHBOARD

  function updateDashboard() {
    const saved = getSavedOpportunities();
    const completed = readStorage("completedDeadlines");

    const savedCount = document.getElementById("savedCount");
    const completedCount = document.getElementById("completedCount");
    const savedContainer = document.getElementById("savedOpportunities");

    if (savedCount) savedCount.textContent = saved.length;
    if (completedCount) completedCount.textContent = completed.length;

    if (savedContainer) {
      if (saved.length === 0) {
        savedContainer.innerHTML =
          '<p class="empty-message">You have not saved any opportunities yet.</p>';
      } else {
        savedContainer.innerHTML = saved.map(item => `
          <div class="saved-opportunity">
            <a href="opportunity.html?id=${encodeURIComponent(item.id)}">
              ${escapeHTML(item.name)}
            </a>
            <button type="button" class="remove-saved"
              data-id="${escapeHTML(item.id)}">
              Remove
            </button>
          </div>
        `).join("");

        savedContainer.querySelectorAll(".remove-saved").forEach(button => {
          button.addEventListener("click", async () => {
            const opportunityId = button.dataset.id;

            button.disabled = true;

            try {
              const response = await fetch(
                `http://localhost:3000/api/saved-opportunities/${encodeURIComponent(opportunityId)}?client_id=${encodeURIComponent(clientId)}`,
                { method: "DELETE" }
              );

              if (!response.ok) {
                throw new Error("Could not remove saved opportunity.");
              }

              await loadSavedOpportunities();
              updateSaveButtons();
              updateDashboard();

            } catch (error) {
              console.error("Remove error:", error);
              alert("Could not remove this opportunity. Please try again.");
              button.disabled = false;
            }
          });
        });
      }
    }
  }


  // 8. OPPORTUNITY DETAILS
  const opportunityPage = document.getElementById("opportunityTitle");

  if (opportunityPage) {
    const params = new URLSearchParams(window.location.search);
    const opportunity = opportunities[params.get("id")];

    const category = document.getElementById("opportunityCategory");
    const description = document.getElementById("opportunityDescription");
    const overview = document.getElementById("opportunityOverview");

    const eligibilityList = document.getElementById("eligibilityList");
    const benefitsList = document.getElementById("benefitsList");
    const requirementsList = document.getElementById("requirementsList");
    const saveButton = document.querySelector(".save-button");

    function fillList(element, items) {
      if (!element) return;
      element.innerHTML = items.map(item => `<li>${escapeHTML(item)}</li>`).join("");
    }

    if (opportunity) {
      opportunityPage.textContent = opportunity.name;
      if (category) category.textContent = opportunity.category;
      if (description) description.textContent = opportunity.description;
      if (overview) overview.textContent = opportunity.overview;

      fillList(eligibilityList, opportunity.eligibility);
      fillList(benefitsList, opportunity.benefits);
      fillList(requirementsList, opportunity.requirements);

      if (saveButton) saveButton.dataset.name = opportunity.name;

      document.title = `${opportunity.name} | scholarpath`;
    } else {
      opportunityPage.textContent = "Opportunity Not Found";
      if (category) category.textContent = "Not Available";

      if (description) {
        description.textContent = "We could not find the opportunity you requested.";
      }

      if (overview) {
        overview.textContent = "Please return to the Explore page and choose an available opportunity.";
      }

      fillList(eligibilityList, []);
      fillList(benefitsList, []);
      fillList(requirementsList, []);

      if (saveButton) {
        saveButton.disabled = true;
        saveButton.textContent = "Unavailable";
      }

      document.title = "Opportunity Not Found | scholarpath";
    }
  }

  // 9. DEADLINE COMPLETION
  document.querySelectorAll(".complete-button").forEach((button, index) => {
    const deadlineId = button.dataset.id || `deadline-${index + 1}`;
    const completed = readStorage("completedDeadlines");

    if (completed.includes(deadlineId)) {
      button.textContent = "Completed";
      button.classList.add("completed");
    }

    button.addEventListener("click", () => {
      let updatedCompleted = readStorage("completedDeadlines");

      if (updatedCompleted.includes(deadlineId)) {
        updatedCompleted = updatedCompleted.filter(id => id !== deadlineId);
        button.textContent = "Mark Complete";
        button.classList.remove("completed");
      } else {
        updatedCompleted.push(deadlineId);
        button.textContent = "Completed";
        button.classList.add("completed");
      }

      writeStorage("completedDeadlines", updatedCompleted);
      updateDashboard();
    });
  });

  // 10. RESOURCE DETAILS
  const resourceTitle = document.getElementById("resourceTitle");

  if (resourceTitle) {
    const params = new URLSearchParams(window.location.search);
    const resource = resources[params.get("id")];

    const resourceIntro = document.getElementById("resourceIntro");
    const resourceCategory = document.getElementById("resourceCategory");
    const resourceContent = document.getElementById("resourceContent");

    if (resource) {
      resourceTitle.textContent = resource.title;
      if (resourceIntro) resourceIntro.textContent = resource.intro;
      if (resourceCategory) resourceCategory.textContent = resource.category;
      if (resourceContent) resourceContent.innerHTML = resource.content;

      document.title = `${resource.title} | scholarpath`;
    } else {
      resourceTitle.textContent = "Resource Not Found";
      if (resourceIntro) resourceIntro.textContent = "We could not find the resource you requested.";
      if (resourceCategory) resourceCategory.textContent = "Not Available";

      if (resourceContent) {
        resourceContent.innerHTML =
          "<p>Please return to the Resources page and select an available resource.</p>";
      }

      document.title = "Resource Not Found | scholarpath";
    }
  }

  // 11. CONTACT FORM - CONNECTED TO BACKEND
  const contactForm = document.getElementById("contactForm");

  if (contactForm) {
    contactForm.addEventListener("submit", async event => {
      event.preventDefault();

      const submitButton = contactForm.querySelector('button[type="submit"]');
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const subject = document.getElementById("subject").value.trim();
      const message = document.getElementById("message").value.trim();

      if (!name || !email || !subject || !message) {
        alert("Please complete all fields.");
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "Sending...";

      try {
        const response = await fetch("http://localhost:3000/api/contact", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name,
            email,
            message: `Subject: ${subject}\n\n${message}`
          })
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Something went wrong.");
        }

        alert("Thank you for contacting scholarpath! Your message has been received.");
        contactForm.reset();

      } catch (error) {
        alert("Your message could not be sent. Please make sure the scholarpath backend is running.");
        console.error("Contact form error:", error);

      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Send Message";
      }
    });
  }

  // 12. FOOTER YEAR
  document.querySelectorAll(".current-year").forEach(element => {
    element.textContent = new Date().getFullYear();
  });

  // 13. INITIAL PAGE UPDATES
await loadSavedOpportunities();
updateSaveButtons();
updateDashboard();
 
});