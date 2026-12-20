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

loadCondition();