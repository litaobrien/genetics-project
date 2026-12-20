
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
        const results = xml.querySelectorAll("result");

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
        }

    } catch (error) {
        console.log(error);
        searchResults.textContent = "Unable to retrieve search results.";
    }
}

$(document).ready(function () {
    $("#searchInput").autocomplete({
        minLength: 3,
        delay: 500,

        source: async function (request, response) {
            try {
                const result = await fetch(
                    `/api/search?term=${encodeURIComponent(request.term)}`
                );

                if (!result.ok) {
                    throw new Error("Search failed.");
                }

                const data = await result.text();

                const parser = new DOMParser();
                const xml = parser.parseFromString(data, "text/xml");
                const results = xml.querySelectorAll("result");

                const suggestions = [];

                results.forEach(item => {
                    const url = item.querySelector("url").textContent.trim();
                    const slug = url.split("/").filter(Boolean).pop();

                    if (url.includes("/genetics/gene/")) {
                        suggestions.push({
                            label: slug.toUpperCase(),
                            value: slug.toUpperCase(),
                            type: "Gene"
                        });
                    } else if (url.includes("/genetics/condition/")) {
                        suggestions.push({
                            label: slug.replaceAll("-", " "),
                            value: slug.replaceAll("-", " "),
                            type: "Genetic Condition"
                        });
                    }
                });

                response(suggestions.slice(0, 10));

            } catch (error) {
                console.log(error);
                response([]);
            }
        }
    });

    const autocomplete = $("#searchInput").autocomplete("instance");

    autocomplete._renderItem = function (ul, item) {
        const row = $("<div>");
        row.addClass("suggestionItem");

        const name = $("<span>");
        name.text(item.label);

        const type = $("<span>");
        type.addClass("suggestionType");
        type.text(item.type);

        row.append(name);
        row.append(type);

        const listItem = $("<li>");
        listItem.append(row);
        listItem.appendTo(ul);

        return listItem;
    };
});


