/** El nombre de host de la página (`elsaborcito.resthubapp.com`). Aparte para poder simularlo en las pruebas. */
export function currentHostname(): string {
  return window.location.hostname
}
