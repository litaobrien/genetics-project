
async function searchGenetics() {
    const term = document.getElementById("searchInput").value.trim();
    const searchResults = document.getElementById("searchResults");

    searchResults.innerHTML = "";

    if (!term) {
        searchResults.textContent = "Please enter a gene or genetic condition.";
        return;
    }

    try {
        const response = await fetch(`/api/search?term=${encodeURIComponent(term)}`);

        if (!response.ok) {
            throw new Error("Search failed.");
        }

        const data = await response.text();

        const parser = new DOMParser();
        const xml = parser.parseFromString(data, "text/xml");
        
        const results = Array.from(xml.querySelectorAll("result"));

        results.sort((a, b) => {
            const getRank = (result) => {
                const url = result.querySelector("url").textContent.trim();
                const name = url.split("/").filter(Boolean).pop()
                    .replaceAll("-", " ").toLowerCase();

                const searchTerm = term.toLowerCase();

                if (name === searchTerm) {
                    return 0;
                }

                if (name.includes(searchTerm)) {
                    return 1;
                }

                return 2;
            };

            return getRank(a) - getRank(b);
        });

        let count = 0;

        results.forEach(result => {
            const url = result.querySelector("url").textContent.trim();

            if (url.includes("/genetics/condition/") ||
                url.includes("/genetics/gene/")) {

                const slug = url.split("/").filter(Boolean).pop();

                let name;
                let type;

                if (url.includes("/genetics/gene/")) {
                    name = slug.toUpperCase();
                    type = "Gene";
                } else {
                    name = slug.replaceAll("-", " ");
                    type = "Genetic Condition";
                }

                const item = document.createElement("div");
                item.className = "resultItem";

                const link = document.createElement("a");
                link.textContent = name;

                if (type === "Gene") {
                    link.href = `gene.html?id=${encodeURIComponent(slug)}`;
                } else {
                    link.href = `condition.html?id=${encodeURIComponent(slug)}`;
                }

                const description = document.createElement("p");
                description.textContent = type;

                item.appendChild(link);
                item.appendChild(description);

                searchResults.appendChild(item);
                count++;
            }
        });

        if (count === 0) {
            searchResults.textContent = "No results found.";
        } else {
            const instance = new Mark(searchResults);
            instance.mark(term);
        }

    } catch (error) {
        console.log(error);
        searchResults.textContent = "Unable to retrieve search results.";
    }
}