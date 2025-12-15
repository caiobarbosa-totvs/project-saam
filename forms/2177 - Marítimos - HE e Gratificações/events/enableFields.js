var ATIVIDADES = {
    INICIO_0: 0,
    INICIO: 4,
    REALIZA_ALTERACAO: 6,
    VALIDACAO_OPERADOR: 36,
    APROVACAO_GESTOR: 2,
    APROVACAO_RH: 8,
    APROVACAO_CEO: 13
};

// Agrupar atividades do início
var ETAPAS_INICIO = [
    ATIVIDADES.INICIO_0,
    ATIVIDADES.INICIO,
    ATIVIDADES.REALIZA_ALTERACAO
];

var validationRules = {
    [ATIVIDADES.VALIDACAO_OPERADOR]: {
        labelEtapa: 'Validação Operador',
        decisaoRadio: 'rad_decisaoOperador',
        obsField: 'obs_operador',
        requiereObsIfRejected: true
    },
    [ATIVIDADES.APROVACAO_GESTOR]: {
        labelEtapa: 'Aprovação Gestor',
        decisaoRadio: 'rad_decisaoGestor',
        obsField: 'obs_gestor',
        requiereObsIfRejected: true
    },
    [ATIVIDADES.APROVACAO_RH]: {
        labelEtapa: 'Aprovação RH',
        decisaoRadio: 'rad_decisaoRH',
        obsField: 'obs_RH',
        requiereObsIfRejected: true
    },
    [ATIVIDADES.APROVACAO_CEO]: {
        labelEtapa: 'Aprovação CEO',
        decisaoRadio: 'rad_decisaoCEO',
        obsField: 'obs_CEO',
        requiereObsIfRejected: true
    }
};

var requiredFieldsConfig = {
    'campos_iniciais': {
        atividades: ETAPAS_INICIO,
        campos: [
            'nm_coligada',
            'nm_filial',
            'nm_rebocador',
            'nm_evento',
            'nm_justEvento',
            'nm_colaborador',
            'dt_evento'
        ]
    },
    'validacao_operador': {
        atividades: [ATIVIDADES.VALIDACAO_OPERADOR],
        campos: ['rad_decisaoOperador'],
        camposCondicionais: {
            'rad_decisaoOperador': {
                valor: 'reprovado',
                campo: 'obs_operador'
            }
        }
    },
    'aprovacao_gestor': {
        atividades: [ATIVIDADES.APROVACAO_GESTOR],
        campos: ['rad_decisaoGestor'],
        camposCondicionais: {
            'rad_decisaoGestor': {
                valor: 'reprovado',
                campo: 'obs_gestor'
            }
        }
    },
    'aprovacao_rh': {
        atividades: [ATIVIDADES.APROVACAO_RH],
        campos: ['rad_decisaoRH'],
        camposCondicionais: {
            'rad_decisaoRH': {
                valor: 'reprovado',
                campo: 'obs_RH'
            }
        }
    },
    'aprovacao_ceo': {
        atividades: [ATIVIDADES.APROVACAO_CEO],
        campos: ['rad_decisaoCEO'],
        camposCondicionais: {
            'rad_decisaoCEO': {
                valor: 'reprovado',
                campo: 'obs_CEO'
            }
        }
    }
};

// Helper: Obter configuração de validação
function getValidationRule(numState) {
    return validationRules[numState] || null;
}

// Helper: Obter campos obrigatórios da atividade
function getRequiredFieldsForActivity(numState) {
    var allRequired = [];
    
    Object.values(requiredFieldsConfig).forEach(function(config) {
        if (config.atividades.indexOf(numState) >= 0) {
            allRequired = allRequired.concat(config.campos);
            
            if (config.camposCondicionais) {
                Object.keys(config.camposCondicionais).forEach(function(fieldName) {
                    var conditional = config.camposCondicionais[fieldName];
                    var value = $("input[name='" + fieldName + "']:checked").val();
                    
                    if (value === conditional.valor) {
                        allRequired.push(conditional.campo);
                    }
                });
            }
        }
    });
    
    return allRequired;
}


var beginWithDisabled = new RegExp(/^d_/);
function filterDisabled(index, element) {
	return !beginWithDisabled.test(element.id);
}

function disableField($el, disabled) {
	var selector = "#d_" + $el.attr("id") + "[name='d_" + $el.attr("name")
			+ "']";
	$el = $el.filter(filterDisabled);
	if (disabled) {
		$(selector).hide();
		$el.show();
	} else {
		($(selector).length > 0) ? $(selector).show() : $el.before($el.clone()
				.attr({
					"id" : ("d_" + $el.attr("id")),
					"name" : ("d_" + $el.attr("name"))
				}).attr("disabled", true));
		$el.hide();
	}
}

function enableContainer($el, enabled) {
	$($el)
			.find(
					"input[type='radio'],input[type='text'],input[type='checkbox'],input[type='zoom'],textarea,select,input[type='button'],img,button,span")
			.each(function(i) {
				enableField($(this), enabled);
			});
};

function enableField($el, enabled) {
	if ($el.attr("type") == "text") {
		$el.prop("readonly", !enabled);
	} else if ($el.prop("tagName") == "TEXTAREA") {
		$el.prop("readonly", !enabled);
	} else if ($el.prop("tagName") == "SELECT") {
		disableField($el, enabled);
	} else if ($el.attr("type") == "button") {
		$el.prop("disabled", !enabled);
		handleOpacity($el, enabled);
	} else if ($el.prop("tagName") == "SPAN") {
		!enabled ? $el.css("pointer-events", "none") : $el.css(
				"pointer-events", "auto");
		handleOpacity($el, enabled);
	} else if ($el.prop("tagName") == "IMG") {
		$el.prop("onclick", enabled);
		handleOpacity($el, enabled);
	} else if ($el.attr("type") == "radio" || $el.attr("type") == "checkbox") {
		var nameOf = $el.attr("name");
		if (nameOf != "") {
			var selector = "[name='" + nameOf + "'],[name^='" + nameOf
					+ "___']";
			$el = $(selector).filter(filterDisabled);
			if ($el.length
					&& $el.length > 0
					&& ($el.attr("type") == "radio" || $el.attr("type") == "checkbox")) {
				$el.each(function(i) {
					var labelSelector = "label[for^='" + $(this).prop("id")
							+ "'],label[for^='d_" + $(this).prop("id") + "']";
					$(labelSelector).each(
							function(i) {
								var prefix = (beginWithDisabled.test($(this)
										.prop("for"))) ? "d_" : "";
								if (enabled) {
									$(this).prop(
											"for",
											$(this).prop("for").replace(
													beginWithDisabled, ""));
								} else if (prefix == "") {
									$(this).prop("for",
											"d_" + $(this).prop("for"));
								}
							});
					disableField($(this), enabled);
				});
			}
		} else {
			disableField($el, enabled);
		}
	} else {
		$el.prop("readonly", !enabled);
	}
}
function handleOpacity($el, enabled) {
	if (enabled) {
		$el.css("opacity", 1);
		$el.css("filter", "");
	} else {
		$el.css("opacity", 0.7);
		$el.css("filter", "alpha(opacity=70)");
	}
}