# Genetics Explorer

## Project Description

Genetics Explorer is a website designed to make information about human genes and genetic conditions easier to access and understand. 

The website provides users with a centralized resource to search for genes and genetic conditions, explore related information, and save items for future reference.

## Target Browsers

Intended for desktop web browsers
- Chrome
- Firefox
- Safari
- ...And more!

----------------------

## Developer Manual

### Installation

Before installation, make sure `Node.js`, `npm`, and `Git` are installed on computer

Steps:
1. Clone GitHub repository and navigate to project folder

```bash
git close https://github.com/litaobrien/genetics-project.git
cd genetics-project
```

2. Install required dependencies

```bash
npm install
```

3. Create a `.env` file in the main project folder and add your own Supabase URL and API key

```env
SUPABASE_URL=your_url
SUPABASE_KEY=your_key
```

### Running Application

1. Start the server by running this command in the terminal:

    ```bash
    node index.js
    ```

2. Open [http://localhost:3000]

3. Keep server running while using the website

### Testing Application

Start server and open website at `http://localhost:3000`

Test these features to make sure the application is working properly:
1. Search for a gene (ex:HTT) or a genetic condition (ex:Huntingtons)
2. Check that matching search results appear and that search terms are highlighted
3. Select a gene or genetic condition and check that its information is properly displayed
4. Hover over information icons to check that the tooltips appear
5. Save a gene and/or a genetic condition
6. Select the Saved Items page and check that items appear
7. Refresh page and check that the saved items are still there
8. Remove a saved item and check that it no longer appears

### API

The backend uses Express.js to handle requests from the frontend. The endpoints retrieve information from MedlinePlus Genetics and manage saved items in Supabase/

* GET - `/api/search` - Searches for genes and genetic conditions
* GET - `/api/conditions/:id` - Retriences information about a specific genetic condition
* GET - `/api/gene/:id` - Retriences information about a specific gene
* GET - `/api/saved` - Retrieves a visitor's saved items from Supabase
* POST - `/api/saved` - Saves a gene or genetic condition to Supabase
* DELETE - `/api/saved/:id` - Removes a saved item from Supabase

The visitorID is stored in the user's browser using localStorage.

All API endpoints are located in the `index.js` file.

### Bugs

No major bugs, but some limitations:

- Search results may not be accurate if a gene or genetic condition is misspelled
- Some genes or genetic conditions may have limited information depending on the data provided
- Saved items are specific to the browser being used
- Only intended for prototype testing only, RLS disabled

### Future Development

- Improvde search feature
- Add more definitions for genetics and medical terminology
- Add more sources of genetic information to provide users with additional resources




