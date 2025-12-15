
function requiredFieldsRule() {

	injectRequiredCSS();

	$('label').removeClass('required');

	applyRequiredFieldsForCurrentActivity(CURRENT_STATE);
}

function injectRequiredCSS() {
	if ($("style:contains('.required::before')").length == 0) {
		$("<style>")
				.prop("type", "text/css")
				.html(
						".required::before{ content: '* '; color: red; font-weight: bold; }")
				.appendTo("head");
	}
}

function applyRequiredFieldsForCurrentActivity(currentActivity) {

	var requiredFields = getRequiredFieldsForActivity(currentActivity);

	requiredFields.forEach(function(fieldName) {
		setRequired(fieldName, true);
	});
}

function setRequired(name, isRequired) {

	name = name.split("___");

	var $label = $("[for='" + name + "']");

	if (isRequired) {
		$label.addClass('required');
	} else {
		$label.removeClass('required');
	}
}

function updateRequiredFieldsForDecision(decisionRadioName, currentActivity) {

	applyRequiredFieldsForCurrentActivity(currentActivity);
}
