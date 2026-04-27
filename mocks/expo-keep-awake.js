const activateKeepAwake = () => {};
const activateKeepAwakeAsync = () => Promise.resolve();
const deactivateKeepAwake = () => {};
const useKeepAwake = () => {};

module.exports = {
  activateKeepAwake,
  activateKeepAwakeAsync,
  deactivateKeepAwake,
  useKeepAwake,
  default: { activateKeepAwake, activateKeepAwakeAsync, deactivateKeepAwake, useKeepAwake },
};
