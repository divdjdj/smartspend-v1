import connectToDatabase from './mongodb';
import MarketingConfig, { IMarketingConfig } from '@/features/shared/model/marketing-config';
// import MarketingConfig, { IMarketingConfig } from '@/features/shared/model/marketing-config';
// import { connectDB } from './mongodb';

export const DEFAULT_MARKETING_CONFIG = {
  contact: {
    whatsappNumber: "918770066995",
    supportEmail: "contact@spendsmartsubscriptions.in",
    phoneNumber: "+91 8770066995",
    officeHours: "Mon–Sat, 10 AM – 8 PM IST",
  },
  tools: {
    heroTitle: "Explore 80+ Most Demanded Subscriptions Across Various Categories with Guaranteed Savings of 50% & More.",
    heroSubtitle: "Direct Access & Savings",
    requestDescription: "We source many more subscriptions on request. Drop us a message.",
  },
  referral: {
    heroTitle: "Share the Savings. Earn Rewards.",
    heroSubtitle: "Enjoying your savings with SpendSmart? Refer your friends, colleagues, or network and get rewarded when they make a successful purchase.",
    cashReward: {
      title: "Cash Reward",
      aboveAmountText: "Get ₹1,000 for referrals resulting in purchases above ₹4,000",
      belowAmountText: "Get ₹500 for referrals resulting in purchases below ₹4,000",
    },
    subscriptionReward: {
      title: "Subscription Reward",
      desc1: "Receive 3 Months FREE on a subscription from our exclusive rewards list.",
      desc2: "Can also be applied to eligible existing subscriptions.",
    },
    bonusTitle: "Bonus for Your Referral",
    bonusDesc: "Your referral receives an additional ₹500 OFF on their purchase when they join through your unique referral link.",
    trackingTitle: "Real-Time Performance Tracking",
    trackingDesc: "All referral commissions are tracked transparently through your unique referral link. Every registered referrer receives a personalized tracking link, allowing you to monitor referrals and earnings in real time.",
  },
  privacy: {
    lastUpdated: "June 2026",
    sections: [
      {
        title: "Information We Collect",
        content: "We may collect:\n- Name\n- Phone number\n- Subscription requirements\n- Information voluntarily shared during communication",
      },
      {
        title: "How We Use Your Information",
        content: "We use your information to:\n- Process subscription orders\n- Provide customer support\n- Share activation and order updates\n- Improve our services",
      },
      {
        title: "Information Sharing",
        content: "We do not sell, rent, or trade your personal information. Information may only be shared when required to complete a subscription activation or comply with legal obligations.",
      },
      {
        title: "Data Security",
        content: "We take reasonable measures to protect your information from unauthorized access, alteration, disclosure, or destruction. While no method of transmission over the internet is 100% secure, we strive to use industry-standard practices to safeguard your data.",
      },
      {
        title: "Your Rights",
        content: "You may request access to, correction of, or deletion of your personal information at any time by contacting us via email or by visiting our website.",
      },
      {
        title: "Contact Us",
        content: "If you have any questions, concerns, or requests regarding this Privacy Policy or how your information is handled, our team will be glad to assist you. You can reach out through email, WhatsApp, call, or by visiting our website.\n\nWe aim to respond to every query promptly during our working hours and ensure your concerns are addressed with care and confidentiality.",
      }
    ],
  },
  faq: {
    heroTitle: "Frequently Asked Questions",
    heroSubtitle: "Everything you need to know about our activations, legitimacy, validity, and renewal process.",
    faqs: [
      {
        q: "Are the subscriptions activated on my own account?",
        a: "Yes. In most cases the subscription is activated directly on your own existing account using your own email ID, so you continue with the same profile, settings, and saved data. There is no shared login and no need to hand over your password — you remain the sole owner of the subscription.",
      },
      {
        q: "How exactly does the activation process work?",
        a: "Once you confirm your order, activation happens in one of two ways. For voucher-based subscriptions, you receive an official gift voucher or redemption link to apply on your account by following the simple steps we share. For email-based subscriptions, you only share the email ID, and our team applies the official voucher and completes the activation for you.",
      },
      {
        q: "Do I need to create a new account or change my login?",
        a: "No. You can continue using the same account you already have with the platform — no new sign-up or password change is required. If you don't have an account on that platform yet, you can create one normally on the official website and we will activate the subscription on it.",
      },
      {
        q: "How long does activation usually take?",
        a: "Most activations are completed within a few minutes to a couple of hours after the required details are shared and payment is done. A few subscriptions may take slightly longer depending on the platform's redemption process, usually within the same working day. Our team keeps you updated until activation is confirmed.",
      },
      {
        q: "Why are your prices lower than the official website?",
        a: "We secure subscriptions through official promotional campaigns, regional pricing differences, partner offers, and gift voucher programs that the platforms themselves run. By making use of these legitimate offers, we lower the cost and pass the savings on to you — while you still receive the exact same official subscription and features.",
      },
      {
        q: "Are the subscriptions 100% genuine and official?",
        a: "Yes. Every subscription we deliver is the official subscription from the original platform, activated through approved methods such as official gift vouchers and authorised promotional programs. You get the same features, updates, and experience as someone who paid full price directly.",
      },
      {
        q: "Is this safe? Can my account get suspended?",
        a: "Activations are done only through legitimate, platform-approved methods, which is why your account stays safe and works normally. We never use methods that violate any platform's terms of service, and our team takes full responsibility to resolve the rare issue that may arise.",
      },
      {
        q: "What payment methods do you accept?",
        a: "We accept UPI, bank transfer, and other commonly used payment methods in India. Once you confirm your order, our team shares the available payment options along with the exact amount, so everything stays clear and straightforward before you pay.",
      },
      {
        q: "Will my subscription stop working before the validity ends?",
        a: "No. Subscriptions activated through official gift vouchers and approved methods remain active for the full validity period of your plan — whether that is one month, three months, six months, or a year. In the rare event of any issue with an active subscription, our team is available to resolve it.",
      },
      {
        q: "What if I face an issue during or after activation?",
        a: "Our support team is available to guide you through any activation step and to help resolve any issue that may come up. If something does not work as expected after activation, simply reach out with the details and we will fix the issue, re-activate the subscription, or arrange a suitable replacement.",
      },
      {
        q: "What is your refund and replacement policy?",
        a: "If you cancel your order before the subscription is activated, a refund can be processed. Once the subscription has been successfully activated on your account, refunds are generally not possible, as the voucher has already been redeemed. However, in case of any activation-related issue, a problem in using the subscription, any validity-related concern, or any issue from our side that we are unable to resolve, our team will review the case and provide a fair replacement or alternative resolution wherever possible.",
      },
      {
        q: "Can I renew my subscription with you when it expires?",
        a: "Yes. When your current subscription is nearing expiry, simply reach out to us again and we will help you renew it at the same kind of discounted pricing. Many of our customers continue to renew with us regularly because the savings add up over time.",
      },
      {
        q: "How can I contact SpendSmart Subscriptions?",
        a: "You can reach us through our website, WhatsApp, email, Instagram, or any of our official channels. Our team responds quickly during working hours and is happy to help with any question about a subscription, pricing, activation, or after-sales support.",
      },
    ],
  },
  howPricesAreLower: {
    heroTitle: "How Our Prices Are Lower?",
    heroSubtitle: "Pricing Transparency",
    heroDesc: "We secure subscriptions at discounted rates by leveraging official promotional campaigns, regional pricing differences, and legitimate partner channels.",
    mainDesc1: "Many leading subscription providers run promotional campaigns and special events where official gift vouchers are distributed. Additionally, subscription pricing often varies across different regions, countries, and markets.",
    mainDesc2: "By having access to these opportunities and making use of these legitimate offers, we are able to secure subscriptions at discounted rates and pass those savings directly to our customers. This allows us to provide official subscriptions at significant savings.",
    points: [
      {
        title: "Promotional Campaigns",
        desc: "Platforms run official promotional campaigns and distributor partner offers that distribute high-value gift vouchers.",
      },
      {
        title: "Regional Arbitrage",
        desc: "Software pricing is adjusted regionally to fit purchasing power. We safely source and activate these local promotions.",
      },
      {
        title: "100% Legitimate Activation",
        desc: "Every subscription is activated officially on your personal email and account without policy violations.",
      },
    ],
    activationHeroTitle: "How Activation Works",
    activationHeroSubtitle: "Activation Guide",
    activationHeroDesc: "Getting started is simple. Once your subscription is confirmed, activation happens securely via official gift vouchers or email invitation, directly on your personal account.",
    steps: [
      {
        title: "Receive Your Activation Details",
        desc: "Once your subscription is confirmed, you will either receive an activation gift voucher link or be asked to share your email ID, depending on the subscription.",
      },
      {
        title: "Activate Your Subscription",
        desc: "Gift Voucher Activation: You will receive an activation link along with simple instructions. Just follow the steps provided and redeem the voucher on the respective platform — in most cases, it only takes a few clicks.\n\nEmail-Based Activation: For certain subscriptions, you only need to share your email ID, and our team will complete the activation for you.",
      },
      {
        title: "Start Using Your Subscription",
        desc: "Once activated, you can immediately access and enjoy all the benefits of your subscription.",
      },
    ],
  },
  about: {
    heroTitle: "About Us",
    stats: [
      { label: "Subscriptions", value: "80+" },
      { label: "Customers Served", value: "850+" },
      { label: "Resellers Network", value: "150+" },
      { label: "Founded", value: "2023" },
    ],
    content: "At **SpendSmart Subscriptions**, our journey started with a simple problem.\n\nLike many people, we wanted access to premium subscriptions for work, learning, entertainment, and productivity — but often found the official prices too expensive. While exploring different options, we discovered that many companies regularly offer special promotions, gifting programs, and regional pricing opportunities that can significantly reduce subscription costs.\n\nAs we gained access to these opportunities through trusted and official channels, we realized that many others were facing the same challenge we once did. That sparked an idea: why not build a business that helps people access the same subscriptions at more affordable prices?\n\nFounded in **2023**, SpendSmart Subscriptions was created to make premium subscriptions more accessible and affordable. Since then, we have served **850+ customers** and built a network of **150+ resellers**, providing access to **80+ popular AI, professional, productivity, learning, and entertainment subscriptions**.\n\nToday, we help individuals and businesses save significantly on the subscriptions they use every day while enjoying a simple and seamless activation experience directly on their own accounts.",
  },
  footer: {
    brandDesc: "Helping professionals, creators, and businesses access 80+ professional and AI subscriptions at 50%+ lower prices through a seamless gift voucher activation process across India.",
    copyright: "SpendSmart Subscriptions. All rights reserved.",
  },
  community: {
    badgeText: "Early Access & Offers",
    title: "Join Our WhatsApp Community",
    titleHighlight: "WhatsApp Community",
    description: "Stay ahead of the curve. Get notified instantly about early drops, limited deal alerts, premium subscription slots, and member-only discounted subscription offers directly on your phone.",
    inviteLink: "https://chat.whatsapp.com/JV2dxX7Xyje4K8Wqn1TZKk",
    buttonText: "Join Community Now",
    footnote: "Free to Join • Cancel Anytime",
  }
};

export async function getMarketingConfig(): Promise<IMarketingConfig> {
  await connectToDatabase();
  
  let config = await MarketingConfig.findOne().lean();
  
  if (!config) {
    console.log('[Marketing] Seeding default MarketingConfig...');
    const newConfig = new MarketingConfig(DEFAULT_MARKETING_CONFIG);
    await newConfig.save();
    config = await MarketingConfig.findOne().lean();
  }
  
  const serialized = JSON.parse(JSON.stringify(config));
  const finalConfig = {
    ...DEFAULT_MARKETING_CONFIG,
    ...serialized,
    contact: { ...DEFAULT_MARKETING_CONFIG.contact, ...(serialized?.contact || {}) },
    tools: { ...DEFAULT_MARKETING_CONFIG.tools, ...(serialized?.tools || {}) },
    referral: { ...DEFAULT_MARKETING_CONFIG.referral, ...(serialized?.referral || {}) },
    privacy: { ...DEFAULT_MARKETING_CONFIG.privacy, ...(serialized?.privacy || {}) },
    faq: { ...DEFAULT_MARKETING_CONFIG.faq, ...(serialized?.faq || {}) },
    howPricesAreLower: { ...DEFAULT_MARKETING_CONFIG.howPricesAreLower, ...(serialized?.howPricesAreLower || {}) },
    about: { ...DEFAULT_MARKETING_CONFIG.about, ...(serialized?.about || {}) },
    footer: { ...DEFAULT_MARKETING_CONFIG.footer, ...(serialized?.footer || {}) },
    community: { ...DEFAULT_MARKETING_CONFIG.community, ...(serialized?.community || {}) },
  };

  return finalConfig as IMarketingConfig;
}
