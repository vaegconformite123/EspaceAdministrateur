export interface ISession {
  id_session: string;
  id_visiteur: string;
  date_heure_debut: Date;
  date_heure_fin?: Date;
  source_trafic?: string;
  nb_pages_vues: number;
  duree_session: number;
  page_entree?: string;
  page_sortie?: string;
  objectif_atteint: boolean;
}

export class Session {
  public id_session: string;
  public id_visiteur: string;
  public date_heure_debut: Date;
  public date_heure_fin?: Date;
  public source_trafic?: string;
  public nb_pages_vues: number;
  public duree_session: number;
  public page_entree?: string;
  public page_sortie?: string;
  public objectif_atteint: boolean;

  constructor(data: ISession) {
    this.id_session = data.id_session;
    this.id_visiteur = data.id_visiteur;
    this.date_heure_debut = data.date_heure_debut;
    this.date_heure_fin = data.date_heure_fin;
    this.source_trafic = data.source_trafic;
    this.nb_pages_vues = data.nb_pages_vues;
    this.duree_session = data.duree_session;
    this.page_entree = data.page_entree;
    this.page_sortie = data.page_sortie;
    this.objectif_atteint = data.objectif_atteint;
  }

  public static fromDatabase(row: any): Session {
    return new Session({
      id_session: row.id_session,
      id_visiteur: row.id_visiteur,
      date_heure_debut: new Date(row.date_heure_debut),
      date_heure_fin: row.date_heure_fin ? new Date(row.date_heure_fin) : undefined,
      source_trafic: row.source_trafic,
      nb_pages_vues: row.nb_pages_vues,
      duree_session: row.duree_session,
      page_entree: row.page_entree,
      page_sortie: row.page_sortie,
      objectif_atteint: Boolean(row.objectif_atteint)
    });
  }

  public toJSON(): ISession {
    return {
      id_session: this.id_session,
      id_visiteur: this.id_visiteur,
      date_heure_debut: this.date_heure_debut,
      date_heure_fin: this.date_heure_fin,
      source_trafic: this.source_trafic,
      nb_pages_vues: this.nb_pages_vues,
      duree_session: this.duree_session,
      page_entree: this.page_entree,
      page_sortie: this.page_sortie,
      objectif_atteint: this.objectif_atteint
    };
  }
}
