function getVisitorID() {
    let visitorID = localStorage.getItem("visitorID");

    if (!visitorID) {
        visitorID = crypto.randomUUID();
        localStorage.setItem("visitorID", visitorID);
    }

    return visitorID;
}

async function loadSavedItems() {
    const savedItems = document.getElementById("savedItems");

    try {
        const visitorID = getVisitorID();

        const response = await fetch(
            `/api/saved?visitorID=${encodeURIComponent(visitorID)}`
        );

        if (!response.ok) {
            throw new Error("Unable to retrieve saved items.");
        }

        const data = await response.json();

        savedItems.innerHTML = "";

        if (data.length === 0) {
            savedItems.textContent = "You have no saved items.";
            return;
        }

        data.forEach(item => {
            const container = document.createElement("div");
            container.className = "savedItem";

            const link = document.createElement("a");
            link.textContent = item.name;

            const description = document.createElement("p");

            if (item.type === "gene") {
                link.href = `gene.html?id=${encodeURIComponent(item.slug)}`;
                description.textContent = "Gene";
            } else {
                link.href = `condition.html?id=${encodeURIComponent(item.slug)}`;
                description.textContent = "Genetic Condition";
            }

            container.appendChild(link);
            container.appendChild(description);

            const removeButton = document.createElement("button");

            removeButton.textContent = "Remove";
            removeButton.className = "removeButton";

            removeButton.onclick = function () {
                removeItem(item.id);
            };

            container.appendChild(removeButton);

            savedItems.appendChild(container);
        });

    } catch (error) {
        console.log(error);
        savedItems.textContent = "Unable to retrieve saved items.";
    }
}

async function removeItem(id) {
    try {
        const visitorID = getVisitorID();

        const response = await fetch(
            `/api/saved/${id}?visitorID=${encodeURIComponent(visitorID)}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to remove item.");
        }

        loadSavedItems();

    } catch (error) {
        console.log(error);
        alert("Unable to remove item.");
    }
}

loadSavedItems();