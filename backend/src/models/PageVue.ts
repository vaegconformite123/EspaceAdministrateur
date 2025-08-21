export interface IPageVue {
  id_page_vue?: number;
  id_session: string;
  id_visiteur: string;
  url_page: string;
  date_heure_vue: Date;
  temps_passe_page: number;
  profondeur_scroll: number;
  nb_clics_page: number;
  vitesse_chargement?: number;
  titre_page?: string;
}

export class PageVue {
  public id_page_vue?: number;
  public id_session: string;
  public id_visiteur: string;
  public url_page: string;
  public date_heure_vue: Date;
  public temps_passe_page: number;
  public profondeur_scroll: number;
  public nb_clics_page: number;
  public vitesse_chargement?: number;
  public titre_page?: string;

  constructor(data: IPageVue) {
    this.id_page_vue = data.id_page_vue;
    this.id_session = data.id_session;
    this.id_visiteur = data.id_visiteur;
    this.url_page = data.url_page;
    this.date_heure_vue = data.date_heure_vue;
    this.temps_passe_page = data.temps_passe_page;
    this.profondeur_scroll = data.profondeur_scroll;
    this.nb_clics_page = data.nb_clics_page;
    this.vitesse_chargement = data.vitesse_chargement;
    this.titre_page = data.titre_page;
  }

  public static fromDatabase(row: any): PageVue {
    return new PageVue({
      id_page_vue: row.id_page_vue,
      id_session: row.id_session,
      id_visiteur: row.id_visiteur,
      url_page: row.url_page,
      date_heure_vue: new Date(row.date_heure_vue),
      temps_passe_page: row.temps_passe_page,
      profondeur_scroll: row.profondeur_scroll,
      nb_clics_page: row.nb_clics_page,
      vitesse_chargement: row.vitesse_chargement,
      titre_page: row.titre_page
    });
  }

  public toJSON(): IPageVue {
    return {
      id_page_vue: this.id_page_vue,
      id_session: this.id_session,
      id_visiteur: this.id_visiteur,
      url_page: this.url_page,
      date_heure_vue: this.date_heure_vue,
      temps_passe_page: this.temps_passe_page,
      profondeur_scroll: this.profondeur_scroll,
      nb_clics_page: this.nb_clics_page,
      vitesse_chargement: this.vitesse_chargement,
      titre_page: this.titre_page
    };
  }
}
