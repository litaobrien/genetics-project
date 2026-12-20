function getVisitorID() {
    let visitorID = localStorage.getItem("visitorID");

    if (!visitorID) {
        visitorID = crypto.randomUUID();
        localStorage.setItem("visitorID", visitorID);
    }

    return visitorID;
}

async function isItemSaved(type, slug) {
    const visitorID = getVisitorID();

    const response = await fetch(
        `/api/saved?visitorID=${encodeURIComponent(visitorID)}`
    );

    if (!response.ok) {
        throw new Error("Unable to check saved items.");
    }

    const data = await response.json();

    return data.some(item =>
        item.type === type && item.slug === slug
    );
}

async function loadCondition() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    try {
        const response = await fetch(
            `/api/condition/${encodeURIComponent(id)}`
        );

        if (!response.ok) {
            throw new Error("Unable to retrieve condition information.");
        }

        const data = await response.json();

        // Condition name
        document.getElementById("conditionName").textContent = data.name;
        document.title = data.name + " | Genetics Explorer";

       // Save button
       const saveButton = document.getElementById("saveConditionButton");

        if (await isItemSaved("condition", id)) {
            saveButton.textContent = "Condition Saved";
            saveButton.disabled = true;
        } else {
            saveButton.disabled = false;

            saveButton.onclick = function () {
                saveCondition(data.name, id);
            };
        }

        // Description
        const texts = data["text-list"] || [];

        texts.forEach(item => {
            if (item.text["text-role"] === "description") {
                document.getElementById("description").innerHTML =
                    item.text.html;
            }
        });

        // Inheritance pattern
        const patterns = data["inheritance-pattern-list"] || [];

        patterns.forEach(item => {
            const paragraph = document.createElement("p");
            paragraph.textContent = item["inheritance-pattern"].memo;
            document.getElementById("inheritance").appendChild(paragraph);
        });

        // Related genes
        const genes = data["related-gene-list"] || [];

        genes.forEach(item => {
            const gene = item["related-gene"];
            const listItem = document.createElement("li");
            const link = document.createElement("a");

            link.textContent = gene["gene-symbol"];

            if (gene["ghr-page"]) {
                const slug = gene["ghr-page"].split("/").filter(Boolean).pop();
                link.href = `gene.html?id=${encodeURIComponent(slug)}`;
            }

            listItem.appendChild(link);
            document.getElementById("relatedGenes").appendChild(listItem);
        });

        // Alternative names
        const synonyms = data["synonym-list"] || [];

        synonyms.forEach(item => {
            const listItem = document.createElement("li");
            listItem.textContent = item.synonym;
            document.getElementById("alternativeNames").appendChild(listItem);
        });

        // Source
        document.getElementById("sourceLink").href = data.ghr_page;

        document.getElementById("reviewed").textContent =
            "Last reviewed: " + (data.reviewed || "Not available");

    } catch (error) {
        console.log(error);

        document.getElementById("conditionName").textContent =
            "Unable to retrieve condition information.";
    }
}

async function saveCondition(name, slug) {
    const button = document.getElementById("saveConditionButton");

    button.disabled = true;

    try {
        const response = await fetch("/api/saved", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                type: "condition",
                slug: slug,
                visitorID: getVisitorID()
            })
        });

        if (!response.ok) {
            throw new Error("Unable to save condition.");
        }

        button.textContent = "Condition Saved";

    } catch (error) {
        console.log(error);
        alert("Unable to save condition.");
        button.disabled = false;
    }
}

loadCondition();