function afterProcessCreate(processId){
    
    hAPI.setCardValue("nro_solicitacao", processId);
    hAPI.setCardValue("dt_solicitacao", dataAtual());
    
}

function dataAtual(){
    
    var today = new Date();
    var dd = today.getDate();
    var mm = today.getMonth() + 1; // Janeiro é 0!
    var yyyy = today.getFullYear();

    if (dd < 10) {
        dd = '0' + dd
    }

    if (mm < 10) {
        mm = '0' + mm
    }
    today = dd + '/' + mm + '/' + yyyy;
    
    return today;
    
}