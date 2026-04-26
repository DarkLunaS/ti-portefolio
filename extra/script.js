
// TABS PROJETOS
document.querySelectorAll('.proj-tab').forEach(btn => {
    btn.addEventListener('click', () => {

        // reset
        document.querySelectorAll('.proj-tab, .proj-content')
            .forEach(el => el.classList.remove('active'));

        // ativar botão
        btn.classList.add('active');

        // ativar conteúdo
        const target = btn.dataset.target;
        document.getElementById(target).classList.add('active');
    });
});


// IMAGEM MODAL
// isto é para qualquer imagem que exista na página ou definida
const modal = document.getElementById("imgModal");
const modalImg = document.getElementById("imgModalContent");
const closeBtn = document.querySelector(".img-close");

// todas as imagens dentro dos projetos
// document.querySelectorAll("img") ou ".proj-image img" ou ".imgzoom"
// . indica classe, # indica id sem isso é o elemento <img>
document.querySelectorAll(".imgzoom").forEach(img => {
    img.addEventListener("click", () => {
        modal.style.display = "flex";
        modalImg.src = img.src;
    });
});

// fechar ao clicar no X
closeBtn.onclick = () => {
    modal.style.display = "none";
};

// fechar ao clicar fora da imagem
modal.onclick = (e) => {
    if (e.target === modal) {
        modal.style.display = "none";
    }
};


/* --- 3. LÓGICA DO ACCORDION (EXCLUSIVO) --- */
//o accordion está mais abaixo devido à alteração de carregar os PDF
// document.querySelectorAll('.acc-header').forEach(header => {

//     header.addEventListener('click', () => {
//         const item = header.parentElement;
//         const isActive = item.classList.contains('active');

//         document.querySelectorAll('.accordion-item').forEach(i => {
//             i.classList.remove('active'); //remover activo de todos
//         });

//         if (!isActive) {
//             item.classList.add('active'); //tornar este activo ao ser clicado
//         }
//     });
// });

/*  === Carregar os PDF ===

    MaxForma vai definir o número máximo de PDF que vão ser carregados.
    LoadReflexao vai definir se carrega a reflexão referente à UFCD */

const MaxTrabalho = 10;
let LoadReflexao = 1;
let LoadConteudo = 1;

/*  UFCD tem que estar no formato ##### - Nome e descrição da UFCD exemplo:
    00772 - Sistemas operativos - instalação e configuração
    a função getUFCDNumber vai extrair 00772 do texto */

function getUFCDNumber(text) {
  return text.split(' - ')[0].trim();
}

// extrair número da UFCD (#####)
// function getUFCDNumber(text) {
//   const match = text.match(/^\d+/);
//   return match ? match[0] : null;
// }


/*  a função LoadUFCD vai carregar os PDF da UFCD selecionada e tentar
    carregar de forma sequencial, ex: forma/00772_wrk01.pdf, ...02, etc
    se não existir mais para e carrega a reflexão se definida em LoadReflexao
    se a pasta não existir não tentar nas outras */

// carregar PDFs da UFCD
async function loadUFCD(ufcd, item) {
  const list = [];

// --- conteudos ---
  if (LoadConteudo) {
    try {
      const refUrl = `conteudo/${ufcd}_conteudo.pdf`;
      const res = await fetch(refUrl);

      if (res.ok) {
        list.push(refUrl);
      } 
    } catch {
      
    }
  }

  // --- trabalhos (forma) ---
  for (let i = 1; i <= MaxTrabalho; i++) {
    const num = String(i).padStart(2, '0');
    const url = `formacao/${ufcd}_trabalho_${num}.pdf`;

    //vai tentar carregar todos os PDF até encontrar um que não existe
    try {
      const res = await fetch(url);
      if (!res.ok) break;

      list.push(url);
    } catch {
      break;
    }
  }

  // --- reflexão (docs) ---
  if (LoadReflexao) {
    try {
      const refUrl = `reflexoes/${ufcd}_reflexao.pdf`;
    //   const res = await fetch(refUrl, { method: 'HEAD' });^
      const res = await fetch(refUrl);

      if (res.ok) {
        list.push(refUrl);
      } else {
        //basta faltar um para não carregar mais, remover para funcionar em todas as UFCD
        //LoadReflexao = 0;
      }
    } catch {
      //LoadReflexao = 0;
    }
  }

  renderPreview(list, item);
}


//mostrar os PDF e criar os botões de acordo com os PDF encontrados
function renderPreview(files, item) {
  const preview = item.querySelector('.preview');
  const listContainer = item.querySelector('.pdf-list');

  listContainer.innerHTML = '';

  let trabalhoCount = 0;

  files.forEach((file) => {
    const btn = document.createElement('button');

    if (file.includes('conteudo')) {
      btn.textContent = 'Conteúdo';
    } 
    else if (file.includes('reflexao')) {
      btn.textContent = 'Reflexão';
    } 
    else {
      trabalhoCount++;
      btn.textContent = `Trabalho ${trabalhoCount}`;
    }

    btn.onclick = () => {
      item.querySelectorAll('.pdf-list button')
        .forEach(b => b.classList.remove('active'));

      btn.classList.add('active');
      preview.src = file;
    };

    listContainer.appendChild(btn);
  });
  // files.forEach((file, index) => {
  //   const btn = document.createElement('button');

  //   nome bonito
  //   btn.textContent = file.includes('reflexao')
  //     ? 'Reflexão'
  //     : `Trabalho ${index + 1}`;

  //   btn.onclick = () => {
  //       // remover active de todos (só dentro desta UFCD)
  //       item.querySelectorAll('.pdf-list button')
  //       .forEach(b => b.classList.remove('active'));

  //       // ativar o que fica clicado
  //       btn.classList.add('active');

  //       // apenas o necessário, o que está antes é para estilo
  //       preview.src = file;
  //   };

  //   listContainer.appendChild(btn);




  // });

  // abrir o primeiro automaticamente
  if (files.length > 0) {
    preview.src = files[0];

    //estilo do botão
    const firstBtn = listContainer.querySelector('button');
    if (firstBtn) firstBtn.classList.add('active');
  }
}

  

/* accordion para funcionar com os PDF */
document.querySelectorAll('.acc-header').forEach(header => {

    header.addEventListener('click', () => {
        const item = header.parentElement;
        const isActive = item.classList.contains('active');

        document.querySelectorAll('.accordion-item').forEach(i => {
            i.classList.remove('active');
        });

        if (!isActive) {
            item.classList.add('active');

            // extrair o número da UFCD, necessário para carregar os PDF
            const text = header.innerText;
            const ufcd = getUFCDNumber(text);

            if (ufcd) {
                loadUFCD(ufcd, item);
            }
        }
    });

});


const parts = [
  "%64%61%72%", 
  "6B%6C%75%6E%61%73", 
  "%40", 
  "%67%6D%61%69%6C", 
  "%2E", 
  "%63%6F%6D" 
];



const emailEncoded = parts.join("");
const email = decodeURIComponent(emailEncoded);

const el = document.getElementById("email");

let locked = false; // controla se foi clicado

// hover (mostrar temporariamente)
el.addEventListener("mouseenter", () => {
  if (!locked) showEmail();
});

// sair com rato (voltar atrás)
el.addEventListener("mouseleave", () => {
  if (!locked) hideEmail();
});

// click (fixar)
el.addEventListener("click", () => {
  locked = true;
  showEmail();
});

function showEmail() {
  el.innerHTML = `<a href="mailto:${email}">${email}</a>`;
}

function hideEmail() {
  el.textContent = "Mostrar email";
}