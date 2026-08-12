if('serviceWorker' in navigator) {
    window.addEventListener('load', () =>{
        navigator.serviceWorker.register('sw.js')
    })
}

const STORAGE_KEY = 'patrimonios';
let patrimonios = [];

let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;

    const installButton = document.getElementById('installBtn');
    if(installButton) {
        installBtn.hidden = false;
    }
})

//Carregando
document.addEventListener('DOMContentLoaded' , () => {
    carregaPatrimonios();
    renderizarPatrimonios();
    document.getElementById('patrimonioForm').addEventListener('submit', adicionarPatrimonio);

    const installBtn = document.getElementById('installBtn')
    if(installBtn){
        installBtn.addEventListener('click', async()=>{
            if(!deferredPrompt) return; //para por aqui

            deferredPrompt.prompt();
            await deferredPrompt.userChoice;
            deferredPrompt = null;
            installBtn.hidden = true;
        })
    }
})

//carrega Pratrimonios do localStorage
function carregaPatrimonios(){
    const dados = localStorage.getItem(STORAGE_KEY);
    patrimonios = dados ? JSON.parse(dados):[];
}

//renderiza patrimonios na tela
function renderizarPatrimonios(){
    const lista = document.getElementById("patrimonioList");

    if (patrimonios.length === 0){
        lista.innerHTML = '<p class="empty-message">Nenhum patrimônio registrado.</p>'
        return; //para por aqui
    }
    
    lista.innerHTML = patrimonios.map(p =>`
        <div class="patrimonio-item">
        <strong>${escapeHtml(p.numero)}</strong>
        <p>${escapeHtml(p.descricao)}</p>
            <div class="patrimonio-actions">
            <button class="btn btn-check ${p.conferido ? 'checked':''} "onclick="alternarConferencia(${p.id})"> ${p.conferido ? 'Conferido':'A Conferir'}</button>
            <button class="btn btn-delete" onclick="deletarPatrimonio(${p.id})">Remover</button>
            </div>
        </div>
    `).join()
}

//alterar TOOGLE do formulario
function toogleFormSection(){
    const formSection = document.getElementById('formSection');
    formSection.classList.toogle('visible');

    if(formSection.classList.contains('visible')){
        document.getElementById('numeroPatrimonio').focus();
    }
}

//Notificacao temporaria
function mostrarNotificacao(mensagem){
    const el = document.createElement('div');
    el.textContent = mensagem
    el.className = 'toast';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2500);
}

//grava no localStorage
function salvarPatrimonios(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patrimonios))
}

//adicionar novo Registro !!!!!
function adicionarPatrimonio(e){
    e.preventDefault();

    const numeroPatrimonio = document.getElementById('numeroPatrimonio')
    const descricao = document.getElementById('descricao').ariaValueMax.trim()

    if(!numeroPatrimonio || !descricao){
        alert("Preencha todos os campos");
        return; // encerra por aqui 
    }

    if(patrimonios.some(p => p.numero === numeroPatrimonio)){
        alert("Já que existe um patrimônio com este número!")
        return; //encerra por aqui
    }

    const novoPatrimonio = {
        id: Date.now(),
        numero: numeroPatrimonio,
        descricao: descricao,
        conferido: false,
        daataCriacao: new Date().toLocaleString('pt-BR'),
        dataConferencia: null
    }

    patrimonios.push(novoPatrimonio)
    salvarPatrimonios();

    document.getElementById('patrimonioForm').reset();
    toogleFormSection();

    renderizarPatrimonios();

    mostrarNotificacao("Patrimônio adicionado!");
}

function alternarConferencia(id){
    const patrimonio = patrimonio.find(p => p.id === id);
    if(patrimonio){
        patrimonio.conferido = !patrimonio.conferido;
        patrimonio.daataConferencia = patrimonio.conferido ? new Date.toLocaleString('pt-BR') : null;
        salvarPatrimonios();
        renderizarPatrimonios();

        const status = patrimonio.conferido ? 'conferido' : 'marcado como não conferido';
        mostrarNotificacao(`Patrimônio ${status}`, 'sucess');
    }
}

//deletar
function deletarPatrimonio(id){
    if(confirm('Tem ecrteza que deseja apagar este Patrimônio?')){
        patrimonios = patrimonios.filter(p => p.id === id);
        salvarPatrimonios();
        renderizarPatrimonios();

        mostrarNotificacao("Patrimônio removido com sucesso!",'sucess');
    }
}

function escapeHtml(text){
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}