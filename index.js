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

app.post('/api/saved', async (req, res) => {
    try {
        const { name, type, slug, visitorID } = req.body;

        if (!name || !type || !slug || !visitorID) {
            return res.status(400).json({
                error: 'Missing required information.'
            });
        }

        const { data: existingItem, error: checkError } = await supabase
            .from('savedItems')
            .select('id')
            .eq('visitorID', visitorID)
            .eq('type', type)
            .eq('slug', slug)
            .limit(1);

        if (checkError) {
            throw checkError;
        }

        if (existingItem.length > 0) {
            return res.status(200).json({
                message: 'Item already saved.'
            });
        }

        const { data, error } = await supabase
            .from('savedItems')
            .insert({
                name: name,
                type: type,
                slug: slug,
                visitorID: visitorID
            })
            .select();

        if (error) {
            throw error;
        }

        res.status(201).json(data);

    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: 'Unable to save item.'
        });
    }
});

app.get('/api/saved', async (req, res) => {
    try {
        const visitorID = req.query.visitorID;

        if (!visitorID) {
            return res.status(400).json({
                error: 'Missing visitor ID.'
            });
        }

        const { data, error } = await supabase
            .from('savedItems')
            .select('*')
            .eq('visitorID', visitorID)
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        res.json(data);

    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: 'Unable to retrieve saved items.'
        });
    }
});

app.delete('/api/saved/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const visitorID = req.query.visitorID;

        if (!visitorID) {
            return res.status(400).json({
                error: 'Missing visitor ID.'
            });
        }

        const { error } = await supabase
            .from('savedItems')
            .delete()
            .eq('id', id)
            .eq('visitorID', visitorID);

        if (error) {
            throw error;
        }

        res.json({
            message: 'Item removed successfully.'
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: 'Unable to remove item.'
        });
    }
});

app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});