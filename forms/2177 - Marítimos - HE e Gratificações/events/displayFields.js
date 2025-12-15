function displayFields(form, customHTML) {

	var atividadeAtual = getValue("WKNumState");
	var usuario = getValue("WKUser");
	var modo = form.getFormMode();
	var mobile = form.getMobile();

	form.setShowDisabledFields(true);
	form.setHidePrintLink(true);

	customHTML.append("<script> var CURRENT_STATE = " + atividadeAtual
			+ ";</script>");
	customHTML.append("<script> var MODO_FORM = '" + modo + "';</script>");
	customHTML.append("<script> var MOBILE = " + mobile + ";</script>");

	var INICIO = 4;
	var INICIO_0 = 0;
	var REALIZA_ALTERACAO = 6;
	var VALIDACAO_OPERADOR = 36;
	var APROVACAO_GESTOR = 2;
	var APROVACAO_RH = 8;
	var APROVACAO_CEO = 13;

	// 1. Preenchimento Automático do Solicitante (Início)
	if (atividadeAtual == INICIO || atividadeAtual == INICIO_0) {
		var usuarioObj = fluigAPI.getUserService().getCurrent();
		form.setValue("cd_solicitante", usuarioObj.getCode());
		form.setValue("login_solicitante", usuarioObj.getLogin());
		form.setValue("nm_solicitante", usuarioObj.getFullName());
		form.setValue("dt_solicitacao", dataAtual());
	}

	// 2. Preenchimento Automático do Operador
	if (atividadeAtual == VALIDACAO_OPERADOR) {
		var usuarioObj = fluigAPI.getUserService().getCurrent();
		form.setValue("cd_operador", usuarioObj.getCode());
		form.setValue("nm_operador", usuarioObj.getFullName());
		form.setValue("dt_operador", dataAtual());
	}

	// 3. Preenchimento Automático do Gestor
	if (atividadeAtual == APROVACAO_GESTOR) {
		var usuarioObj = fluigAPI.getUserService().getCurrent();
		form.setValue("cd_gestor", usuarioObj.getCode());
		form.setValue("nm_gestor", usuarioObj.getFullName());
		form.setValue("dt_gestor", dataAtual());
	}

	// 4. Preenchimento Automático do RH
	if (atividadeAtual == APROVACAO_RH) {
		var usuarioObj = fluigAPI.getUserService().getCurrent();
		form.setValue("cd_respRH", usuarioObj.getCode());
		form.setValue("nm_respRH", usuarioObj.getFullName());
		form.setValue("dt_RH", dataAtual());
	}

	// 5. Preenchimento Automático do CEO
	if (atividadeAtual == APROVACAO_CEO) {
		var usuarioObj = fluigAPI.getUserService().getCurrent();
		form.setValue("cd_CEO", usuarioObj.getCode());
		form.setValue("nm_CEO", usuarioObj.getFullName());
		form.setValue("dt_CEO", dataAtual());
	}
}

function dataAtual() {
	var today = new Date();
	var dd = today.getDate();
	var mm = today.getMonth() + 1;
	var yyyy = today.getFullYear();

	if (dd < 10)
		dd = '0' + dd;
	if (mm < 10)
		mm = '0' + mm;

	return dd + '/' + mm + '/' + yyyy;
}