// Versie 38: gedeelde regressies vervangen de vervallen terugcode-/plakroute.
// Dit ingangspunt controleert de actuele scanner-scenario’s in NL/EN op 390/1280 px.
require('./systemplot-slank.cjs')('scanner').catch(error=>{console.error(error);process.exitCode=1});
