export const getMenu = (req, res) => {
  res.json({
    menu: {
      title: 'Non‑Resident Persons',
      items: [
        { label: 'Register', children: [
          { label: 'Register Corporate Non‑Resident', path: '/register/corporate' },
          { label: 'Register Individual Non‑Resident', path: '/register/individual' }
        ]},
        { label: 'List of Non‑Resident Persons', path: '/list' },
        { label: 'Search', path: '/search' },
        { label: 'Collection', path: '/collection' } // placeholder
      ]
    }
  });
};