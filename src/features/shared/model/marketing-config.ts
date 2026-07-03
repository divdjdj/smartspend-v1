import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMarketingConfig extends Document {
  contact: {
    whatsappNumber: string;
    supportEmail: string;
    phoneNumber: string;
    officeHours: string;
  };
  tools: {
    heroTitle: string;
    heroSubtitle: string;
    requestDescription: string;
  };
  referral: {
    heroTitle: string;
    heroSubtitle: string;
    cashReward: {
      title: string;
      aboveAmountText: string;
      belowAmountText: string;
    };
    subscriptionReward: {
      title: string;
      desc1: string;
      desc2: string;
    };
    bonusTitle: string;
    bonusDesc: string;
    trackingTitle: string;
    trackingDesc: string;
  };
  privacy: {
    lastUpdated: string;
    sections: {
      title: string;
      content: string;
    }[];
  };
  faq: {
    heroTitle: string;
    heroSubtitle: string;
    faqs: {
      q: string;
      a: string;
    }[];
  };
  howPricesAreLower: {
    heroTitle: string;
    heroSubtitle: string;
    heroDesc: string;
    mainDesc1: string;
    mainDesc2: string;
    points: {
      title: string;
      desc: string;
    }[];
    activationHeroTitle: string;
    activationHeroSubtitle: string;
    activationHeroDesc: string;
    steps: {
      title: string;
      desc: string;
    }[];
  };
  about: {
    heroTitle: string;
    stats: {
      label: string;
      value: string;
    }[];
    content: string;
  };
  footer: {
    brandDesc: string;
    copyright: string;
  };
  community: {
    badgeText: string;
    title: string;
    titleHighlight: string;
    description: string;
    inviteLink: string;
    buttonText: string;
    footnote: string;
  };
  updatedAt: Date;
}

export type IMarketingConfigModel = Model<IMarketingConfig>;

const MarketingConfigSchema = new Schema<IMarketingConfig, IMarketingConfigModel>(
  {
    contact: {
      whatsappNumber: { type: String, required: true },
      supportEmail: { type: String, required: true },
      phoneNumber: { type: String, required: true },
      officeHours: { type: String, required: true },
    },
    tools: {
      heroTitle: { type: String, required: true },
      heroSubtitle: { type: String, required: true },
      requestDescription: { type: String, required: true },
    },
    referral: {
      heroTitle: { type: String, required: true },
      heroSubtitle: { type: String, required: true },
      cashReward: {
        title: { type: String, required: true },
        aboveAmountText: { type: String, required: true },
        belowAmountText: { type: String, required: true },
      },
      subscriptionReward: {
        title: { type: String, required: true },
        desc1: { type: String, required: true },
        desc2: { type: String, required: true },
      },
      bonusTitle: { type: String, required: true },
      bonusDesc: { type: String, required: true },
      trackingTitle: { type: String, required: true },
      trackingDesc: { type: String, required: true },
    },
    privacy: {
      lastUpdated: { type: String, required: true },
      sections: [{
        title: { type: String, required: true },
        content: { type: String, required: true },
      }],
    },
    faq: {
      heroTitle: { type: String, required: true },
      heroSubtitle: { type: String, required: true },
      faqs: [{
        q: { type: String, required: true },
        a: { type: String, required: true },
      }],
    },
    howPricesAreLower: {
      heroTitle: { type: String, required: true },
      heroSubtitle: { type: String, required: true },
      heroDesc: { type: String, required: true },
      mainDesc1: { type: String, required: true },
      mainDesc2: { type: String, required: true },
      points: [{
        title: { type: String, required: true },
        desc: { type: String, required: true },
      }],
      activationHeroTitle: { type: String, required: true },
      activationHeroSubtitle: { type: String, required: true },
      activationHeroDesc: { type: String, required: true },
      steps: [{
        title: { type: String, required: true },
        desc: { type: String, required: true },
      }],
    },
    about: {
      heroTitle: { type: String, required: true },
      stats: [{
        label: { type: String, required: true },
        value: { type: String, required: true },
      }],
      content: { type: String, required: true },
    },
    footer: {
      brandDesc: { type: String, required: true },
      copyright: { type: String, required: true },
    },
    community: {
      badgeText: { type: String, required: true },
      title: { type: String, required: true },
      titleHighlight: { type: String, required: true },
      description: { type: String, required: true },
      inviteLink: { type: String, required: true },
      buttonText: { type: String, required: true },
      footnote: { type: String, required: true },
    }
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === 'development') {
  delete mongoose.models.MarketingConfig;
}

const MarketingConfig = (
  mongoose.models.MarketingConfig as IMarketingConfigModel
) || mongoose.model<IMarketingConfig, IMarketingConfigModel>('MarketingConfig', MarketingConfigSchema);

export default MarketingConfig;
