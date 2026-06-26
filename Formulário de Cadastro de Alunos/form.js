// ===============================
// DADOS E CONFIGURAÇÕES
// ===============================

/*
 * Carrega os alunos armazenados no Local Storage.
 * Caso não existam registros salvos, a aplicação inicia
 * com uma lista vazia.
 */
const alunos =
    JSON.parse(localStorage.getItem("alunos")) || [];

/*
 * Controla qual aluno está sendo editado.
 * O valor -1 representa o modo de cadastro.
 */
let indiceEdicao = -1;

/*
 * Armazena a instância atual do gráfico Chart.js.
 * Utilizado para atualizar o gráfico sem gerar
 * múltiplas instâncias simultâneas.
 */
let grafico = null;

// ===============================
// PERSISTÊNCIA
// ===============================

/*
 * Responsável por persistir os dados dos alunos
 * no navegador utilizando Local Storage.
 */
function salvarDados() {

    localStorage.setItem(
        "alunos",
        JSON.stringify(alunos)
    );
}

// ===============================
// CÁLCULOS
// ===============================

/*
 * Calcula a nota final do aluno através da soma
 * de todos os componentes avaliativos.
 */
function calcularNotaFinal(
    notaParcial,
    notaExercicios,
    notaProjeto,
    notaRegimental
) {

    return (
        notaParcial +
        notaExercicios +
        notaProjeto +
        notaRegimental
    );
}

/*
 * Determina a situação acadêmica do aluno
 * com base na nota final calculada.
 */
function obterConceito(nota) {

    if (nota >= 6) {
        return "Aprovado";
    }

    if (nota >= 4) {
        return "Avaliação Final";
    }

    return "Reprovado";
}

/*
 * Converte o conceito em uma classe CSS válida,
 * permitindo a aplicação dinâmica de estilos
 * na tabela de resultados.
 */
function gerarClasse(conceito) {

    return conceito
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, "-");
}

// ===============================
// FORMULÁRIO
// ===============================

/*
 * Limpa todos os campos do formulário,
 * encerra o modo de edição e restaura
 * o texto padrão do botão de cadastro.
 */
function limparFormulario() {

    document
        .getElementById("formulario")
        .reset();

    indiceEdicao = -1;

    document.getElementById(
        "btnCadastrar"
    ).textContent = "Salvar Aluno";
}

/*
 * Captura os valores preenchidos pelo usuário
 * e monta o objeto aluno utilizado pela aplicação.
 */
function obterDadosFormulario() {

    return {

        nome:
            document.getElementById("nome")
            .value
            .trim(),

        rgm:
            document.getElementById("rgm")
            .value
            .trim(),

        notaParcial:
            parseFloat(
                document.getElementById(
                    "notaParcial"
                ).value
            ),

        notaExercicios:
            parseFloat(
                document.getElementById(
                    "notaExercicios"
                ).value
            ),

        notaProjeto:
            parseFloat(
                document.getElementById(
                    "notaProjeto"
                ).value
            ),

        notaRegimental:
            parseFloat(
                document.getElementById(
                    "notaRegimental"
                ).value
            )
    };
}

// ===============================
// VALIDAÇÕES
// ===============================

/*
 * Executa as validações necessárias para garantir
 * a integridade dos dados antes do cadastro
 * ou atualização de um aluno.
 */
function validarAluno(aluno) {

    if (!aluno.nome) {

        alert(
            "Informe o nome do aluno."
        );

        return false;
    }

    if (!aluno.rgm) {

        alert(
            "Informe o RGM."
        );

        return false;
    }

    if (
        aluno.notaParcial < 0 ||
        aluno.notaParcial > 2
    ) {

        alert(
            "Nota Parcial inválida."
        );

        return false;
    }

    if (
        aluno.notaExercicios < 0 ||
        aluno.notaExercicios > 1
    ) {

        alert(
            "Nota Exercícios inválida."
        );

        return false;
    }

    if (
        aluno.notaProjeto < 0 ||
        aluno.notaProjeto > 2
    ) {

        alert(
            "Nota Projeto inválida."
        );

        return false;
    }

    if (
        aluno.notaRegimental < 0 ||
        aluno.notaRegimental > 5
    ) {

        alert(
            "Nota Regimental inválida."
        );

        return false;
    }

    return true;
}

/*
 * Verifica se já existe um aluno cadastrado
 * utilizando o mesmo RGM.
 *
 * Durante a edição, o próprio registro é ignorado
 * na validação para evitar falsos positivos.
 */
function rgmDuplicado(rgm) {

    return alunos.some(
        (aluno, indice) => {

            if (
                indice === indiceEdicao
            ) {
                return false;
            }

            return aluno.rgm === rgm;
        }
    );
}

// ===============================
// CADASTRAR / EDITAR
// ===============================

/*
 * Responsável por cadastrar novos alunos
 * ou atualizar registros existentes.
 *
 * O fluxo inclui:
 * - Captura dos dados do formulário;
 * - Validação das informações;
 * - Verificação de RGM duplicado;
 * - Persistência dos dados;
 * - Atualização da interface.
 */
function cadastrarAluno() {

    const aluno =
        obterDadosFormulario();

    if (
        !validarAluno(aluno)
    ) {
        return;
    }

    if (
        rgmDuplicado(
            aluno.rgm
        )
    ) {

        alert(
            "Já existe um aluno com esse RGM."
        );

        return;
    }

    if (
        indiceEdicao >= 0
    ) {

        alunos[indiceEdicao] =
            aluno;

        alert(
            "Aluno atualizado com sucesso."
        );

    } else {

        alunos.push(aluno);

        alert(
            "Aluno cadastrado com sucesso."
        );
    }

    salvarDados();

    limparFormulario();

    exibirDados();

    atualizarGrafico();
}

// ===============================
// EDITAR
// ===============================

/*
 * Carrega os dados do aluno selecionado
 * para o formulário, permitindo a edição
 * das informações já cadastradas.
 */
function editarAluno(indice) {

    const aluno =
        alunos[indice];

    document.getElementById(
        "nome"
    ).value = aluno.nome;

    document.getElementById(
        "rgm"
    ).value = aluno.rgm;

    document.getElementById(
        "notaParcial"
    ).value =
        aluno.notaParcial;

    document.getElementById(
        "notaExercicios"
    ).value =
        aluno.notaExercicios;

    document.getElementById(
        "notaProjeto"
    ).value =
        aluno.notaProjeto;

    document.getElementById(
        "notaRegimental"
    ).value =
        aluno.notaRegimental;

    indiceEdicao =
        indice;

    document.getElementById(
        "btnCadastrar"
    ).textContent =
        "Atualizar Aluno";
}

/*
 * Disponibiliza as funções no escopo global
 * para utilização pelos botões gerados
 * dinamicamente na tabela HTML.
 */
window.editarAluno = editarAluno;
window.excluirAluno = excluirAluno;

// ===============================
// EXCLUIR
// ===============================

/*
 * Remove um aluno da lista após confirmação
 * do usuário, evitando exclusões acidentais.
 *
 * Após a remoção, os dados são persistidos
 * novamente e a interface é atualizada.
 */
function excluirAluno(indice) {

    const confirmar =
        confirm(
            "Deseja realmente excluir este aluno?"
        );

    if (!confirmar) {
        return;
    }

    alunos.splice(
        indice,
        1
    );

    salvarDados();

    exibirDados();
}

// ===============================
// ESTATÍSTICAS DA TURMA
// ===============================

/*
 * Calcula e exibe indicadores estatísticos
 * da turma em formato de tabela.
 *
 * Métricas apresentadas:
 * - Quantidade total de alunos;
 * - Média geral;
 * - Maior nota;
 * - Menor nota;
 * - Quantidade de aprovados;
 * - Quantidade em avaliação final;
 * - Quantidade de reprovados;
 * - Percentual de aprovação.
 */
function atualizarEstatisticas() {

    const divEstatisticas =
        document.getElementById(
            "estatisticas"
        );

    if (alunos.length === 0) {

        divEstatisticas.innerHTML = `
            <h2>Estatísticas da Turma</h2>
            <p>Nenhum aluno cadastrado.</p>
        `;

        return;
    }

    const notas = alunos.map(aluno =>
        calcularNotaFinal(
            aluno.notaParcial,
            aluno.notaExercicios,
            aluno.notaProjeto,
            aluno.notaRegimental
        )
    );

    const media =
        notas.reduce(
            (total, nota) =>
                total + nota,
            0
        ) / notas.length;

    const maior =
        Math.max(...notas);

    const menor =
        Math.min(...notas);

    const aprovados =
        notas.filter(
            nota => nota >= 6
        ).length;

    const avaliacaoFinal =
        notas.filter(
            nota =>
                nota >= 4 &&
                nota < 6
        ).length;

    const reprovados =
        notas.filter(
            nota => nota < 4
        ).length;

    const percentualAprovacao =
        (
            aprovados /
            alunos.length
        ) * 100;

    divEstatisticas.innerHTML = `
        <h2>Estatísticas da Turma</h2>

        <table class="tabela-estatisticas">

            <thead>
                <tr>
                    <th>Total</th>
                    <th>Média</th>
                    <th>Maior Nota</th>
                    <th>Menor Nota</th>
                    <th>Aprovados</th>
                    <th>Avaliação Final</th>
                    <th>Reprovados</th>
                    <th>% Aprovação</th>
                </tr>
            </thead>

            <tbody>
                <tr>
                    <td>${alunos.length}</td>
                    <td>${media.toFixed(2)}</td>
                    <td>${maior.toFixed(2)}</td>
                    <td>${menor.toFixed(2)}</td>
                    <td>${aprovados}</td>
                    <td>${avaliacaoFinal}</td>
                    <td>${reprovados}</td>
                    <td>${percentualAprovacao.toFixed(1)}%</td>
                </tr>
            </tbody>

        </table>
    `;
}

// ===============================
// RANKING DOS ALUNOS
// ===============================

/*
 * Gera um ranking ordenado por desempenho,
 * classificando os alunos da maior para
 * a menor nota final.
 *
 * A lista original não é alterada, sendo
 * utilizada uma cópia para ordenação.
 */
function atualizarRanking() {

    const divRanking =
        document.getElementById(
            "rankingConteudo"
        );

    if (alunos.length === 0) {

        divRanking.innerHTML =
            "<p>Nenhum aluno cadastrado.</p>";

        return;
    }

    const ranking =
        [...alunos].sort(
            (a, b) => {

                const notaA =
                    calcularNotaFinal(
                        a.notaParcial,
                        a.notaExercicios,
                        a.notaProjeto,
                        a.notaRegimental
                    );

                const notaB =
                    calcularNotaFinal(
                        b.notaParcial,
                        b.notaExercicios,
                        b.notaProjeto,
                        b.notaRegimental
                    );

                return notaB - notaA;
            }
        );

    let html = `
        <table class="tabela-ranking">

            <thead>
                <tr>
                    <th>Posição</th>
                    <th>Nome</th>
                    <th>RGM</th>
                    <th>Nota Final</th>
                </tr>
            </thead>

            <tbody>
    `;

    ranking.forEach(
        (aluno, indice) => {

            const notaFinal =
                calcularNotaFinal(
                    aluno.notaParcial,
                    aluno.notaExercicios,
                    aluno.notaProjeto,
                    aluno.notaRegimental
                );

            html += `
                <tr>

                    <td>
                        ${indice + 1}
                    </td>

                    <td>
                        ${aluno.nome}
                    </td>

                    <td>
                        ${aluno.rgm}
                    </td>

                    <td>
                        ${notaFinal.toFixed(2)}
                    </td>

                </tr>
            `;
        }
    );

    html += `
            </tbody>

        </table>
    `;

    divRanking.innerHTML =
        html;
}

// ===============================
// TABELA PRINCIPAL
// ===============================

/*
 * Renderiza os dados dos alunos na tabela.
 *
 * Também aplica filtros de pesquisa por
 * nome ou RGM em tempo real e atualiza
 * automaticamente estatísticas e ranking.
 */
function exibirDados() {

    const tbody =
        document.getElementById(
            "tbodyDados"
        );

    const filtro =
        document
            .getElementById(
                "pesquisa"
            )
            .value
            .toLowerCase();

    let html = "";

    alunos.forEach(
        (aluno, indice) => {

            /*
             * Permite localizar registros
             * utilizando nome ou RGM.
             */
            const correspondePesquisa =

                aluno.nome
                    .toLowerCase()
                    .includes(filtro)

                ||

                aluno.rgm
                    .toLowerCase()
                    .includes(filtro);

            if (
                !correspondePesquisa
            ) {
                return;
            }

            const notaFinal =
                calcularNotaFinal(
                    aluno.notaParcial,
                    aluno.notaExercicios,
                    aluno.notaProjeto,
                    aluno.notaRegimental
                );

            const conceito =
                obterConceito(
                    notaFinal
                );

            const classe =
                gerarClasse(
                    conceito
                );

            html += `
                <tr>

                    <td>
                        ${aluno.nome}
                    </td>

                    <td>
                        ${aluno.rgm}
                    </td>

                    <td>
                        ${aluno.notaParcial}
                    </td>

                    <td>
                        ${aluno.notaExercicios}
                    </td>

                    <td>
                        ${aluno.notaProjeto}
                    </td>

                    <td>
                        ${aluno.notaRegimental}
                    </td>

                    <td>
                        ${notaFinal.toFixed(2)}
                    </td>

                    <td class="${classe}">
                        ${conceito}
                    </td>

                    <td>

                        <button
                            class="btn-editar"
                            onclick="editarAluno(${indice})">
                            Editar
                        </button>

                        <button
                            class="btn-excluir"
                            onclick="excluirAluno(${indice})">
                            Excluir
                        </button>

                    </td>

                </tr>
            `;
        }
    );

    tbody.innerHTML =
        html;

    /*
     * Mantém os componentes analíticos
     * sincronizados com os dados exibidos.
     */
    atualizarEstatisticas();

    atualizarRanking();
}

// ===============================
// TEMA CLARO / ESCURO
// ===============================

/*
 * Alterna entre os temas claro e escuro.
 *
 * A preferência do usuário é armazenada
 * no Local Storage para persistência
 * entre diferentes sessões.
 */
function alternarTema() {

    document.body.classList.toggle(
        "dark"
    );

    const temaAtual =
        document.body.classList.contains(
            "dark"
        )
            ? "dark"
            : "light";

    localStorage.setItem(
        "tema",
        temaAtual
    );
}

/*
 * Recupera e aplica automaticamente
 * o tema utilizado na última sessão.
 */
function carregarTema() {

    const temaSalvo =
        localStorage.getItem(
            "tema"
        );

    if (
        temaSalvo === "dark"
    ) {

        document.body.classList.add(
            "dark"
        );
    }
}

// ===============================
// GRÁFICO CHART.JS
// ===============================

/*
 * Atualiza o gráfico de desempenho da turma.
 *
 * O gráfico apresenta a distribuição dos alunos
 * entre aprovados, avaliação final e reprovados,
 * oferecendo uma visão visual rápida do cenário
 * acadêmico da turma.
 */
function atualizarGrafico() {

    /*
     * Calcula a quantidade de alunos aprovados.
     */
    const aprovados =
        alunos.filter(aluno => {

            const nota =
                calcularNotaFinal(
                    aluno.notaParcial,
                    aluno.notaExercicios,
                    aluno.notaProjeto,
                    aluno.notaRegimental
                );

            return nota >= 6;
        }).length;

    /*
     * Calcula a quantidade de alunos em avaliação final.
     */
    const avaliacaoFinal =
        alunos.filter(aluno => {

            const nota =
                calcularNotaFinal(
                    aluno.notaParcial,
                    aluno.notaExercicios,
                    aluno.notaProjeto,
                    aluno.notaRegimental
                );

            return (
                nota >= 4 &&
                nota < 6
            );

        }).length;

    /*
     * Calcula a quantidade de alunos reprovados.
     */
    const reprovados =
        alunos.filter(aluno => {

            const nota =
                calcularNotaFinal(
                    aluno.notaParcial,
                    aluno.notaExercicios,
                    aluno.notaProjeto,
                    aluno.notaRegimental
                );

            return nota < 4;

        }).length;

    const canvas =
        document.getElementById(
            "graficoConceitos"
        );

    /*
     * Garante que o elemento canvas exista
     * antes da criação do gráfico.
     */
    if (!canvas) {
        return;
    }

    const ctx =
        canvas.getContext("2d");

    /*
     * Remove o gráfico anterior para evitar
     * sobreposição de múltiplas instâncias.
     */
    if (grafico) {
        grafico.destroy();
    }

    /*
     * Cria um gráfico de pizza utilizando
     * a biblioteca Chart.js.
     */
    grafico =
        new Chart(ctx, {

            type: "pie",

            data: {

                labels: [
                    "Aprovados",
                    "Avaliação Final",
                    "Reprovados"
                ],

                datasets: [

                    {
                        data: [
                            aprovados,
                            avaliacaoFinal,
                            reprovados
                        ]
                    }

                ]
            },

            options: {

                responsive: true,

                plugins: {

                    legend: {

                        position: "bottom"
                    }
                }
            }
        });
}

// ===============================
// EXPORTAÇÃO CSV
// ===============================

/*
 * Gera e realiza o download de um arquivo CSV
 * contendo os principais dados dos alunos.
 *
 * Esse recurso facilita análises externas
 * em ferramentas como Excel e Google Sheets.
 */
function exportarCSV() {

    if (
        alunos.length === 0
    ) {

        alert(
            "Nenhum aluno cadastrado."
        );

        return;
    }

    let csv =
        "Nome,RGM,Nota Final,Conceito\n";

    alunos.forEach(aluno => {

        const notaFinal =
            calcularNotaFinal(
                aluno.notaParcial,
                aluno.notaExercicios,
                aluno.notaProjeto,
                aluno.notaRegimental
            );

        const conceito =
            obterConceito(
                notaFinal
            );

        csv +=
            `${aluno.nome},${aluno.rgm},${notaFinal.toFixed(2)},${conceito}\n`;
    });

    const blob =
        new Blob(
            [csv],
            {
                type:
                    "text/csv;charset=utf-8;"
            }
        );

    const link =
        document.createElement(
            "a"
        );

    link.href =
        URL.createObjectURL(
            blob
        );

    link.download =
        "alunos.csv";

    link.click();
}

// ===============================
// EXPORTAÇÃO PDF
// ===============================

/*
 * Gera um relatório PDF contendo
 * os dados acadêmicos dos alunos.
 *
 * Implementado com a biblioteca jsPDF.
 */
function gerarPDF() {

    if (
        alunos.length === 0
    ) {

        alert(
            "Nenhum aluno cadastrado."
        );

        return;
    }

    const {
        jsPDF
    } = window.jspdf;

    const doc =
        new jsPDF();

    /*
     * Define o título principal do relatório.
     */
    doc.setFontSize(16);

    doc.text(
        "Relatório de Alunos",
        10,
        15
    );

    let y = 30;

    alunos.forEach(aluno => {

        const notaFinal =
            calcularNotaFinal(
                aluno.notaParcial,
                aluno.notaExercicios,
                aluno.notaProjeto,
                aluno.notaRegimental
            );

        const conceito =
            obterConceito(
                notaFinal
            );

        doc.text(
            `${aluno.nome} | ${aluno.rgm} | ${notaFinal.toFixed(2)} | ${conceito}`,
            10,
            y
        );

        y += 8;

        /*
         * Adiciona novas páginas automaticamente
         * quando o conteúdo ultrapassa o limite.
         */
        if (y > 270) {

            doc.addPage();

            y = 20;
        }
    });

    doc.save(
        "relatorio-alunos.pdf"
    );
}

// ===============================
// EVENTOS
// ===============================

/*
 * Centraliza todos os eventos da interface.
 *
 * Essa abordagem melhora a organização
 * e facilita futuras manutenções.
 */
function configurarEventos() {

    document
        .getElementById(
            "btnCadastrar"
        )
        .addEventListener(
            "click",
            cadastrarAluno
        );

    document
    .getElementById("btnMostrar")
    .addEventListener(
        "click",
        mostrarDados
    );

    document
        .getElementById(
            "btnCSV"
        )
        .addEventListener(
            "click",
            exportarCSV
        );

    document
        .getElementById(
            "btnPDF"
        )
        .addEventListener(
            "click",
            gerarPDF
        );

    document
        .getElementById(
            "btnTema"
        )
        .addEventListener(
            "click",
            alternarTema
        );

    document
        .getElementById(
            "pesquisa"
        )
        .addEventListener(
            "keyup",
            exibirDados
        );
}

// ===============================
// INICIALIZAÇÃO
// ===============================

/*
 * Executado automaticamente após o carregamento
 * completo da página.
 *
 * Responsável por restaurar configurações
 * e registrar todos os eventos da aplicação.
 */
window.onload = () => {

    carregarTema();

    configurarEventos();
};

// ===============================
// MOSTRAR DADOS
// ===============================

/*
 * Exibe todas as áreas de visualização
 * do sistema e atualiza os componentes
 * dependentes dos dados cadastrados.
 *
 * Áreas exibidas:
 * - Estatísticas da turma;
 * - Gráfico de desempenho;
 * - Ranking dos alunos;
 * - Campo de pesquisa;
 * - Tabela principal.
 */
function mostrarDados() {

    document
        .getElementById("estatisticas")
        .classList.remove("oculto");

    document
        .getElementById("grafico-section")
        .classList.remove("oculto");

    document
        .getElementById("ranking")
        .classList.remove("oculto");

    document
        .querySelector(".pesquisa-container")
        .classList.remove("oculto");

    document
        .querySelector(".tabela-container")
        .classList.remove("oculto");

    /*
     * Atualiza os dados exibidos na interface
     * e recria o gráfico com as informações atuais.
     */
    exibirDados();

    atualizarGrafico();
}

function mostrarDados() {

    document
        .getElementById("estatisticas")
        .classList.remove("oculto");

    document
        .getElementById("grafico-section")
        .classList.remove("oculto");

    document
        .getElementById("ranking")
        .classList.remove("oculto");

    document
        .querySelector(".pesquisa-container")
        .classList.remove("oculto");

    document
        .querySelector(".tabela-container")
        .classList.remove("oculto");

    exibirDados();

    atualizarGrafico();
}