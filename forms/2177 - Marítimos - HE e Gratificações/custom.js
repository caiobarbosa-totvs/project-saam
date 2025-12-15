$(document).ready(function() {
    // 1. Carregar regras de campos obrigatórios
    if (typeof requiredFieldsRule === "function")
        requiredFieldsRule();

    // 2. Inicializar visibilidade e bloqueio
    init();

    // 3. Validar estado do botão
    setTimeout(validaEstadoBotaoEnviar, 500);
});

function init() {
    trataVisibilidadeEBloqueio();
}

function trataVisibilidadeEBloqueio() {
    // Bloquear painel solicitação em etapas posteriores
    if (CURRENT_STATE != ATIVIDADES.INICIO && 
        CURRENT_STATE != ATIVIDADES.INICIO_0 &&
        CURRENT_STATE != ATIVIDADES.REALIZA_ALTERACAO) {
        if (typeof enableContainer === "function") {
            enableContainer($("#div_solicitacao"), false);
        }
    }

    // Etapa Operador (36)
    if (CURRENT_STATE == ATIVIDADES.VALIDACAO_OPERADOR) {
        $("#div_operador").removeClass("fs-display-none");
    }

    // Etapa Gestor (2)
    if (CURRENT_STATE == ATIVIDADES.APROVACAO_GESTOR) {
        $("#div_operador").removeClass("fs-display-none");
        $("#div_gestor").removeClass("fs-display-none");

        if (typeof enableContainer === "function")
            enableContainer($("#div_operador"), false);
    }

    // Etapa RH (8)
    if (CURRENT_STATE == ATIVIDADES.APROVACAO_RH) {
        $("#div_operador").removeClass("fs-display-none");
        $("#div_gestor").removeClass("fs-display-none");
        $("#div_RH").removeClass("fs-display-none");

        if (typeof enableContainer === "function") {
            enableContainer($("#div_operador"), false);
            enableContainer($("#div_gestor"), false);
        }
    }

    // Etapa CEO (13)
    if (CURRENT_STATE == ATIVIDADES.APROVACAO_CEO) {
        $("#div_operador").removeClass("fs-display-none");
        $("#div_gestor").removeClass("fs-display-none");
        $("#div_RH").removeClass("fs-display-none");
        $("#div_CEO").removeClass("fs-display-none");

        if (typeof enableContainer === "function") {
            enableContainer($("#div_operador"), false);
            enableContainer($("#div_gestor"), false);
            enableContainer($("#div_RH"), false);
        }
    }

    // Modo Visualização
    if (MODO_FORM == "VIEW") {
        $("#div_operador").removeClass("fs-display-none");
        $("#div_gestor").removeClass("fs-display-none");
        $("#div_RH").removeClass("fs-display-none");
        $("#div_CEO").removeClass("fs-display-none");
    }
}

function validaEstadoBotaoEnviar() {
    var bloqueia = false;
    var msgErro = "";

    // Obter configuração de validação
    // (função de enableFields.js)
    var validationRule = getValidationRule(CURRENT_STATE);

    if (validationRule) {
        var $radio = $("input[name='" + validationRule.decisaoRadio + "']:checked");
        var $obsField = $("#" + validationRule.obsField);
        var valorDecisao = $radio.val();
        var textoObs = $obsField.val();

        // Remover classe de erro anterior
        $obsField.closest(".form-group").removeClass("has-error");
        $("#aviso_" + validationRule.obsField).remove();

        // Se decidiu "reprovado", obriga justificativa
        if (valorDecisao === "reprovado") {
            if (!textoObs || textoObs.trim() === "") {
                bloqueia = true;
                msgErro = "Justificativa obrigatória para reprovação.";

                $obsField.closest(".form-group").addClass("has-error");

                if ($("#aviso_" + validationRule.obsField).length === 0) {
                    $obsField.after('<span id="aviso_' + validationRule.obsField
                            + '" class="aviso-obrigatorio"><i class="fluigicon fluigicon-warning-sign"></i> '
                            + msgErro + '</span>');
                }
            }
        }
    }

    var btnEnviar = window.parent.$("[data-send]");

    if (bloqueia) {
        if (!btnEnviar.prop("disabled")) {
            btnEnviar.prop("disabled", true);
        }
    } else {
        btnEnviar.prop("disabled", false);
    }
}

function setSelectedZoomItem(selectedItem) {
    if (selectedItem.inputId == "nm_coligada") {
        $("#cd_coligada").val(selectedItem.CODCOLIGADA);
        if (window["nm_filial"]) {
            window["nm_filial"].clear();
            reloadZoomFilterValues("nm_filial", "CODCOLIGADA,"
                    + selectedItem.CODCOLIGADA);
        }
    }

    if (selectedItem.inputId == "nm_filial") {
        $("#cd_filial").val(selectedItem.CODFILIAL);
        if (window["nm_colaborador"]) {
            window["nm_colaborador"].clear();
            reloadZoomFilterValues("nm_colaborador", "CODCOLIGADA,"
                    + $("#cd_coligada").val() + ",CODFILIAL,"
                    + selectedItem.CODFILIAL);
        }
    }

    if (selectedItem.inputId == "nm_colaborador") {
        $("#cd_chapa").val(selectedItem.CHAPA);
    }

    if (selectedItem.inputId == "nm_evento") {
        $("#cd_evento").val(selectedItem.CODIGO);
        if (selectedItem.EVE_TIPO)
            trataTipoEvento(selectedItem.EVE_TIPO);
    }

    if (selectedItem.inputId == "nm_rebocador") {
        $("#cd_rebocador").val(selectedItem.CODIGO);
    }

    if (selectedItem.inputId == "nm_justEvento") {
        $("#cd_justEvento").val(selectedItem.CODIGO);
    }
}

function removedZoomItem(removedItem) {
    if (removedItem.inputId == "nm_coligada") {
        $("#cd_coligada").val("");
        if (window["nm_filial"])
            window["nm_filial"].clear();
        $("#cd_filial").val("");
    }

    if (removedItem.inputId == "nm_filial") {
        $("#cd_filial").val("");
        if (window["nm_colaborador"])
            window["nm_colaborador"].clear();
    }

    if (removedItem.inputId == "nm_evento") {
        $("#cd_evento").val("");
        trataTipoEvento(null);
    }

    if (removedItem.inputId == "nm_colaborador")
        $("#cd_chapa").val("");
    if (removedItem.inputId == "nm_rebocador")
        $("#cd_rebocador").val("");
    if (removedItem.inputId == "nm_justEvento")
        $("#cd_justEvento").val("");
}

function trataTipoEvento(tipo) {
    $("#vl_dias_evento").prop("readonly", true).val("");
    $("#vl_hr_evento").prop("readonly", true).val("");

    if (tipo == 'D' || tipo == 'DIA') {
        $("#vl_dias_evento").prop("readonly", false);
    } else if (tipo == 'H' || tipo == 'HORA') {
        $("#vl_hr_evento").prop("readonly", false);
    }
}
