# ⚔️ Ficha de Arsenal — Deus da Guerra

Ficha interativa web para acompanhar a jornada de **Mestre Arsenal** no livro-jogo **Deus da Guerra** (universo de *Tormenta*, publicado pela Jambô Editora).

🔗 **Acesse a ficha online:** [fumalyson.github.io/ficha-de-arsenal](https://fumalyson.github.io/ficha-de-arsenal/)

---

## ✨ Funcionalidades

- **Ficha Interativa Completa:** Acompanhamento prático dos atributos e do progresso durante a leitura do livro-jogo.
- **Magias Divinas:** Consulta e gerenciamento das magias disponíveis para o personagem.
- **Itens Reais do Livro:** Catálogo de equipamentos e artefatos com checklist de itens adquiridos.
- **Sincronização na Nuvem:** Salvamento automático do progresso com autenticação por e-mail e senha via **Supabase Auth**, permitindo continuar a leitura em diferentes dispositivos.
- **Suporte a PWA:** Configurado com `manifest.json` e ícone dedicado para instalação rápida na tela inicial do celular ou desktop.

---

## 🛠️ Tecnologias Utilizadas

- **HTML5, CSS3 e JavaScript (Vanilla):** Interface leve e sem dependência de frameworks pesados.
- **Supabase Auth:** Autenticação de usuários e sincronização automática de dados na nuvem.
- **GitHub Pages:** Hospedagem estática da aplicação.

---

## 📂 Estrutura do Projeto

```text
ficha-de-arsenal/
├── index.html      # Estrutura principal da aplicação
├── styles.css      # Estilização e layout responsivo
├── app.js          # Lógica principal da ficha e interface
├── data.js         # Dados do livro-jogo (Magias Divinas, itens reais e checklists)
├── cloud.js        # Integração com Supabase Auth e sincronização na nuvem
├── manifest.json   # Configurações de Web App (PWA)
└── icon.svg        # Ícone da aplicação
