import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TrishulIcon } from '../components/ShivIcons';

export const NotFoundPage: React.FC = () => {
  const { language } = useApp();

  const copy = {
    hi: {
      code: '404',
      title: 'यह पृष्ठ उपलब्ध नहीं है',
      desc: 'आप जिस लिंक पर आए हैं वह बदल गया है या मौजूद नहीं है। कृपया नीचे दिए गए अनुभागों से आगे बढ़ें।',
      home: 'होम पेज',
      janSamvad: 'जनसंवाद',
      shivJap: 'शिव जप',
    },
    mr: {
      code: '404',
      title: 'हे पृष्ठ उपलब्ध नाही',
      desc: 'तुम्ही उघडलेला दुवा बदलला आहे किंवा अस्तित्वात नाही. कृपया खालील मुख्य विभागांवरून पुढे जा.',
      home: 'मुख्यपृष्ठ',
      janSamvad: 'जनसंवाद',
      shivJap: 'शिव जप',
    },
    en: {
      code: '404',
      title: 'Page Not Found',
      desc: 'The link you opened does not exist or may have moved. Use the shortcuts below to continue.',
      home: 'Home',
      janSamvad: 'Jan Samvad',
      shivJap: 'Shiv Jap',
    },
  }[language];

  return (
    <main className="relative z-10 flex min-h-[70svh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-[#071E35]/14 bg-[#F8F4EB]/96 p-7 text-center text-[#102437] shadow-2xl sm:p-9">
        <p className="font-display-eczar text-5xl font-bold text-[#EA963F]">{copy.code}</p>
        <h1 className="font-display-eczar mt-2 text-2xl font-bold text-[#102437] sm:text-3xl">
          {copy.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#4E463F] sm:text-[15px]">{copy.desc}</p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            to="/"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#102437] px-5 text-sm font-bold text-[#F8F4EB] transition hover:bg-[#193550]"
          >
            <Home className="h-4 w-4" />
            <span>{copy.home}</span>
          </Link>
          <Link
            to="/shiv-jap/jap"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#EA963F] px-5 text-sm font-bold text-[#102437] transition hover:brightness-105"
          >
            <TrishulIcon className="h-4 w-4" />
            <span>{copy.shivJap}</span>
          </Link>
          <Link
            to="/jan-samvad"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#701E25]/35 bg-white px-5 text-sm font-bold text-[#701E25] transition hover:bg-[#701E25]/6"
          >
            <Users className="h-4 w-4" />
            <span>{copy.janSamvad}</span>
          </Link>
        </div>
      </div>
    </main>
  );
};
