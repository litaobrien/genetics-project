const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
  res.sendFile('public/home.html', { root: __dirname });
});

app.get('/api/search', async (req, res) => {
    try {
        const term = req.query.term;

        if (!term) {
            return res.status(400).json({ error: 'Please enter a search term.' });
        }

        const response = await fetch(
            `https://wsearch.nlm.nih.gov/ws/query?db=ghr&term=${encodeURIComponent(term)}`
        );

        if (!response.ok) {
            throw new Error('Unable to retrieve search results.');
        }

        const data = await response.text();

        res.type('xml').send(data);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Unable to retrieve search results.' });
    }
});

app.get('/api/condition/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const response = await fetch(
            `https://medlineplus.gov/download/genetics/condition/${encodeURIComponent(id)}.json`
        );

        if (!response.ok) {
            throw new Error('Unable to retrieve condition information.');
        }

        const data = await response.json();

        res.json(data);

    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: 'Unable to retrieve condition information.'
        });
    }
});

app.get('/api/gene/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const response = await fetch(
            `https://medlineplus.gov/download/genetics/gene/${encodeURIComponent(id)}.json`
        );

        if (!response.ok) {
            throw new Error('Unable to retrieve gene information.');
        }

        const data = await response.json();

        res.json(data);

    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: 'Unable to retrieve gene information.'
        });
    }
});

app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});