export interface HomeProject {
  id: string;
  title: string;
  category: string;
  year: string;
  image: string;
  /** Telefon uchun tik muqova, admin paneldan */
  phone?: string;
  href: string;
}

export interface HomeDirection {
  id: string;
  title: string;
  description: string;
  image: string;
}

export interface HomeBrand {
  id: string;
  name: string;
  logo_url: string;
}

