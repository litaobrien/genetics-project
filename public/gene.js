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

async function loadGene() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    try {
        const response = await fetch(
            `/api/gene/${encodeURIComponent(id)}`
        );

        if (!response.ok) {
            throw new Error("Unable to retrieve gene information.");
        }

        const data = await response.json();

        // Gene symbol and name
        document.getElementById("geneSymbol").textContent =
            data["gene-symbol"];

        document.getElementById("geneName").textContent =
            data.name;

        document.title = data["gene-symbol"] + " | Genetics Explorer";

        // Save button
        const saveButton = document.getElementById("saveGeneButton");

        if (await isItemSaved("gene", id)) {
            saveButton.textContent = "Gene Saved";
            saveButton.disabled = true;
        } else {
            saveButton.disabled = false;

            saveButton.onclick = function () {
                saveGene(data["gene-symbol"], id);
            };
        }

        // Gene function
        const texts = data["text-list"] || [];

        texts.forEach(item => {
            if (item.text["text-role"] === "function") {
                document.getElementById("geneFunction").innerHTML =
                    item.text.html;
            }
        });

        // Related genetic conditions
        const conditions = data["related-health-condition-list"] || [];

        conditions.forEach(item => {
            const condition = item["related-health-condition"];
            const listItem = document.createElement("li");
            const link = document.createElement("a");

            link.textContent = condition.name;

            if (condition["ghr-page"]) {
                const slug = condition["ghr-page"].split("/").filter(Boolean).pop();
                link.href = `condition.html?id=${encodeURIComponent(slug)}`;
            }

            listItem.appendChild(link);
            document.getElementById("relatedConditions").appendChild(listItem);
        });

        // Alternative names
        const synonyms = data["synonym-list"] || [];

        synonyms.forEach(item => {
            const listItem = document.createElement("li");
            listItem.textContent = item.synonym;
            document.getElementById("alternativeNames").appendChild(listItem);
        });

        // Source
        document.getElementById("sourceLink").href = data["ghr-page"];

        document.getElementById("reviewed").textContent =
            "Last reviewed: " + (data.reviewed || "Not available");

    } catch (error) {
        console.log(error);

        document.getElementById("geneSymbol").textContent =
            "Unable to retrieve gene information.";
    }
}

tippy(".infoIcon", {
    placement: "top",
    arrow: true,
    animation: "fade",
    maxWidth: 300,
    theme: "genetics"
});

async function saveGene(name, slug) {
    const button = document.getElementById("saveGeneButton");

    button.disabled = true;

    try {
        const response = await fetch("/api/saved", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                type: "gene",
                slug: slug,
                visitorID: getVisitorID()
            })
        });

        if (!response.ok) {
            throw new Error("Unable to save gene.");
        }

        button.textContent = "Gene Saved";

    } catch (error) {
        console.log(error);
        alert("Unable to save gene.");
        button.disabled = false;
    }
}

loadGene();