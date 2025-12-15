var lineBreaker = "\n";
var rules = [ validateTable, validateField ];

var beforeSendValidate = function(numState, nextState) {
	var validationRule = getValidationRule(numState);

	if (!validationRule) {
		return;
	}

	validateDecision(validationRule);
};

function validateRequiredFields(numState) {

	var requiredFields = getRequiredFieldsForActivity(numState);

	var errorMessages = "";

	requiredFields.forEach(function(fieldName) {
		var $el = $("[name='" + fieldName + "']");
		var selector = "[name='" + fieldName + "']";

		if ($el.length > 0) {

			var validation = validateField($el, selector);

			if (validation.status === "error") {
				errorMessages += validation.message;
			}
		}
	});

	if (errorMessages !== "") {
		throw "Atenção! Preencha todos os campos obrigatórios:" + lineBreaker
				+ errorMessages;
	}
}

function validateDecision(rule) {
	var decisao = $("input[name='" + rule.decisaoRadio + "']:checked").val();
	var observacao = $("#" + rule.obsField).val().trim();

	if (!decisao) {
		throw "Atenção: É obrigatório selecionar uma opção de Decisão na etapa "
				+ rule.labelEtapa + ".";
	}

	if (rule.requiereObsIfRejected && decisao === "reprovado") {
		if (!observacao || observacao === "") {
			$("#" + rule.obsField).focus();
			throw "Atenção: Para a opção 'Não validado' ou 'Reprovado', "
					+ "é OBRIGATÓRIO preencher o campo Observações / Justificativas.";
		}
	}
}

function validateTable(el) {
	var validation = new Validation();
	if ($(el).prop("tagName") === "TABLE") {
		validation.status = "ignore";
		if ($(el).find("tr").length <= 2) {

		}
	}
	return validation;
}

function validateField(el, selector) {
	var validation = new Validation();

	if (([ "radio", "checkbox" ].indexOf($(el).attr("type")) >= 0 && $(selector
			+ ':checked').length <= 0)
			|| (el.value == "" && el.tagName != "SPAN")) {

		validation.message = "Campo " + getLabel($(el).attr("name"))
				+ " é obrigatório!" + lineBreaker;
		validation.status = "error";
	}

	return validation;
}

function Validation() {
	this.status = "success";
	this.message = "";
}

function getLabel(name) {
	name = name.split("___");
	var label = $("[for='" + name + "']").html();
	return (label) ? label : name;
}
