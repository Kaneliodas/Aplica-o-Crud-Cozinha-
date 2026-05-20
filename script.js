const CATEGORY_LABELS = {
    'sobremesa': 'Sobremesa',
    'prato-principal': 'Prato principal',
    'entrada': 'Entrada',
    'bebida': 'Bebida',
    'lanche': 'Lanche',
    'outro': 'Outro'
  };

  let recipes = JSON.parse(localStorage.getItem('sousas_recipes') || '[]');
  let editingId = null;
  let deletingId = null;

  function save() {
    localStorage.setItem('sousas_recipes', JSON.stringify(recipes));
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
  }

  function catClass(cat) {
    return 'cat-' + cat;
  }

  function renderCards() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    const cat = document.getElementById('filterCat').value;
    const grid = document.getElementById('recipeGrid');

    let filtered = recipes.filter(r => {
      const matchQ = !q || r.name.toLowerCase().includes(q) || (r.desc || '').toLowerCase().includes(q);
      const matchCat = !cat || r.category === cat;
      return matchQ && matchCat;
    });

    document.getElementById('recipesCount').innerHTML =
      `<strong>${filtered.length}</strong> receita${filtered.length !== 1 ? 's' : ''} encontrada${filtered.length !== 1 ? 's' : ''}`;

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <svg width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.2" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
            <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
            <line x1="9" y1="9" x2="9.01" y2="9"/>
            <line x1="15" y1="9" x2="15.01" y2="9"/>
          </svg>
          <h3>Nenhuma receita encontrada</h3>
          <p>Tente outra busca ou adicione uma nova receita!</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered.map(r => `
      <div class="recipe-card">
        <div class="card-banner" style="background:${bannerColor(r.category)}"></div>
        <div class="card-body">
          <span class="card-category ${catClass(r.category)}">${CATEGORY_LABELS[r.category] || r.category}</span>
          <h3 class="card-title">${escHtml(r.name)}</h3>
          <div class="card-meta">
            ${r.time ? `<span><svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>${escHtml(r.time)}</span>` : ''}
            ${r.servings ? `<span><svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>${escHtml(r.servings)}</span>` : ''}
            ${r.difficulty ? `<span>⭐ ${escHtml(r.difficulty)}</span>` : ''}
          </div>
          ${r.desc ? `<p class="card-desc">${escHtml(r.desc)}</p>` : ''}
          <div class="card-footer">
            <button class="btn-icon view-btn" onclick="viewRecipe('${r.id}')">
              <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              Ver
            </button>
            <button class="btn-icon edit" onclick="editRecipe('${r.id}')">
              <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Editar
            </button>
            <button class="btn-icon del" onclick="deleteRecipe('${r.id}')">
              <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
              Excluir
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  function bannerColor(cat) {
    const map = {
      'sobremesa': '#C04A1A',
      'prato-principal': '#4A6741',
      'entrada': '#6A3A9A',
      'bebida': '#1A5F8A',
      'lanche': '#8A6A00',
      'outro': '#666'
    };
    return map[cat] || '#666';
  }

  function escHtml(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
  }

  /* FORM */
  let ingredientCount = 0;
  let stepCount = 0;

  function addIngredient(val = '') {
    ingredientCount++;
    const list = document.getElementById('ingList');
    const row = document.createElement('div');
    row.className = 'ingredient-row';
    row.innerHTML = `
      <input type="text" class="ing-input" placeholder="Ex: 1 xícara de açúcar" value="${escHtml(val)}">
      <button class="btn-remove-ing" onclick="this.parentElement.remove()">✕</button>
    `;
    list.appendChild(row);
  }

  function addStep(val = '') {
    stepCount++;
    const list = document.getElementById('stepsList');
    const n = list.children.length + 1;
    const row = document.createElement('div');
    row.className = 'step-row';
    row.innerHTML = `
      <div class="step-num">${n}</div>
      <textarea class="step-input" placeholder="Descreva este passo...">${escHtml(val)}</textarea>
      <button class="btn-remove-ing" onclick="removeStep(this)" style="margin-top:0.55rem">✕</button>
    `;
    list.appendChild(row);
  }

  function removeStep(btn) {
    btn.parentElement.remove();
    document.querySelectorAll('.step-num').forEach((el, i) => el.textContent = i + 1);
  }

  function openForm(recipe = null) {
    editingId = recipe ? recipe.id : null;
    document.getElementById('formTitle').textContent = recipe ? 'Editar Receita' : 'Nova Receita';
    document.getElementById('fName').value = recipe ? recipe.name : '';
    document.getElementById('fCat').value = recipe ? recipe.category : 'sobremesa';
    document.getElementById('fTime').value = recipe ? (recipe.time || '') : '';
    document.getElementById('fServings').value = recipe ? (recipe.servings || '') : '';
    document.getElementById('fDiff').value = recipe ? (recipe.difficulty || 'Fácil') : 'Fácil';
    document.getElementById('fDesc').value = recipe ? (recipe.desc || '') : '';

    const ingList = document.getElementById('ingList');
    const stepsList = document.getElementById('stepsList');
    ingList.innerHTML = '';
    stepsList.innerHTML = '';
    ingredientCount = 0;
    stepCount = 0;

    if (recipe && recipe.ingredients && recipe.ingredients.length) {
      recipe.ingredients.forEach(i => addIngredient(i));
    } else {
      addIngredient(); addIngredient(); addIngredient();
    }

    if (recipe && recipe.steps && recipe.steps.length) {
      recipe.steps.forEach(s => addStep(s));
    } else {
      addStep(); addStep();
    }

    document.getElementById('formOverlay').classList.add('open');
  }

  function closeForm() {
    document.getElementById('formOverlay').classList.remove('open');
    editingId = null;
  }

  function saveRecipe() {
    const name = document.getElementById('fName').value.trim();
    if (!name) { showToast('⚠️ Dê um nome à receita!'); return; }

    const ingredients = [...document.querySelectorAll('.ing-input')]
      .map(i => i.value.trim()).filter(Boolean);
    const steps = [...document.querySelectorAll('.step-input')]
      .map(i => i.value.trim()).filter(Boolean);

    const data = {
      id: editingId || uid(),
      name,
      category: document.getElementById('fCat').value,
      time: document.getElementById('fTime').value.trim(),
      servings: document.getElementById('fServings').value.trim(),
      difficulty: document.getElementById('fDiff').value,
      desc: document.getElementById('fDesc').value.trim(),
      ingredients,
      steps,
      createdAt: editingId ? (recipes.find(r => r.id === editingId)?.createdAt || Date.now()) : Date.now()
    };

    if (editingId) {
      const idx = recipes.findIndex(r => r.id === editingId);
      recipes[idx] = data;
      showToast('✓ Receita atualizada!');
    } else {
      recipes.unshift(data);
      showToast('✓ Receita adicionada!');
    }

    save();
    closeForm();
    renderCards();
  }

  /* VIEW */
  function viewRecipe(id) {
    const r = recipes.find(r => r.id === id);
    if (!r) return;

    document.getElementById('viewTitle').textContent = r.name;
    document.getElementById('viewBody').innerHTML = `
      <span class="view-category ${catClass(r.category)}">${CATEGORY_LABELS[r.category] || r.category}</span>
      <div class="view-meta">
        ${r.time ? `<span>⏱ ${escHtml(r.time)}</span>` : ''}
        ${r.servings ? `<span>👥 ${escHtml(r.servings)}</span>` : ''}
        ${r.difficulty ? `<span>⭐ ${escHtml(r.difficulty)}</span>` : ''}
      </div>
      ${r.desc ? `<p class="view-desc">"${escHtml(r.desc)}"</p>` : ''}
      ${r.ingredients && r.ingredients.length ? `
        <h4 class="view-section-title">Ingredientes</h4>
        <ul class="view-ingredients">
          ${r.ingredients.map(i => `<li>${escHtml(i)}</li>`).join('')}
        </ul>
      ` : ''}
      ${r.steps && r.steps.length ? `
        <h4 class="view-section-title">Modo de Preparo</h4>
        <ol class="view-steps">
          ${r.steps.map((s, i) => `<li><div class="snum">${i+1}</div><span>${escHtml(s)}</span></li>`).join('')}
        </ol>
      ` : ''}
    `;
    document.getElementById('viewOverlay').classList.add('open');
  }

  function closeView() {
    document.getElementById('viewOverlay').classList.remove('open');
  }

  /* EDIT */
  function editRecipe(id) {
    const r = recipes.find(r => r.id === id);
    if (r) openForm(r);
  }

  /* DELETE */
  function deleteRecipe(id) {
    const r = recipes.find(r => r.id === id);
    if (!r) return;
    deletingId = id;
    document.getElementById('deleteRecipeName').textContent = r.name;
    document.getElementById('deleteOverlay').classList.add('open');
  }

  function closeDelete() {
    document.getElementById('deleteOverlay').classList.remove('open');
    deletingId = null;
  }

  function confirmDelete() {
    recipes = recipes.filter(r => r.id !== deletingId);
    save();
    showToast('Receita excluída.');
    closeDelete();
    renderCards();
  }

  /* CLOSE ON BACKDROP */
  ['formOverlay','viewOverlay','deleteOverlay'].forEach(id => {
    document.getElementById(id).addEventListener('click', function(e) {
      if (e.target === this) {
        this.classList.remove('open');
        editingId = null; deletingId = null;
      }
    });
  });

  /* SEED DATA */
  if (recipes.length === 0) {
    recipes = [{
      id: uid(),
      name: 'Pudim de Leite Condensado',
      category: 'sobremesa',
      time: '2h',
      servings: '8 porções',
      difficulty: 'Médio',
      desc: 'Receita clássica da família, cremosa e irresistível.',
      ingredients: [
        '1 xícara (chá) de açúcar',
        'Meia xícara (chá) de água quente',
        '1 lata de leite condensado (395g)',
        '2 medidas (da lata) de leite integral (790ml)',
        '3 ovos'
      ],
      steps: [
        'Em uma panela de fundo largo, derreta o açúcar até ficar dourado.',
        'Acrescente a água quente e mexa com uma colher. Deixe ferver até dissolver os torrões e a calda engrossar.',
        'Forre com a calda uma forma com furo central (19 cm de diâmetro) e reserve.',
        'Em um liquidificador, bata todos os ingredientes do pudim e despeje na forma reservada.',
        'Cubra com papel-alumínio e leve ao forno médio (180°C), em banho-maria, por cerca de 1h30.',
        'Depois de frio, leve para gelar por cerca de 6 horas. Desenforme e sirva.'
      ],
      createdAt: Date.now()
    }];
    save();
  }

  renderCards();