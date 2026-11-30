import { Article, Category } from './types';
import { createAnimatedArtwork } from './services/articleArtwork';

/**
 * Hand-curated briefs written from public publisher RSS reports. They are
 * shipped with the app so every reader receives them, and they are inserted
 * into existing browser libraries by a one-time migration in ArticleContext.
 * LUTTERME credits the originating outlet and never presents these as its own
 * reporting.
 */
export const DESK_BRIEFS_VERSION = 1;

export const DESK_BRIEFS: Article[] = [
  {
    id: 'desk-ghana-barbados-mission',
    title: 'Ghana to open a Mission in Barbados – President Mahama',
    excerpt:
      'Reported by Ghana Business News: President Mahama says a new Ghanaian mission in Barbados is a priority for next year.',
    content: `Curated brief. Reported by Ghana Business News.

President John Dramani Mahama has announced plans by the Government of Ghana to open additional diplomatic missions next year, with Barbados prioritised for a Ghanaian Mission as a reciprocal measure to deepen relations between the two countries.

The announcement was made at the conclusion of a bilateral meeting with Prime Minister Mia Amor Mottley in Bridgetown, Barbados. President Mahama also congratulated Barbados on its 60th Independence Anniversary and the anniversary of its Fifth Republic.

The two leaders reaffirmed longstanding historical, cultural and people-to-people ties between Ghana and Barbados, as well as the wider Caribbean Community (CARICOM). They described the recent United Nations General Assembly resolution on reparative justice as historic, noting that it had created an important platform for global discussions on reparations.`,
    bodyHtml: `<p><strong>Curated brief. Reported by Ghana Business News.</strong></p><p>President John Dramani Mahama has announced plans by the Government of Ghana to open additional diplomatic missions next year, with Barbados prioritised for a Ghanaian Mission as a reciprocal measure to deepen relations between the two countries.</p><p>The announcement was made at the conclusion of a bilateral meeting with Prime Minister Mia Amor Mottley in Bridgetown, Barbados. President Mahama also congratulated Barbados on its 60th Independence Anniversary and the anniversary of its Fifth Republic.</p><p>The two leaders reaffirmed longstanding historical, cultural and people-to-people ties between Ghana and Barbados, as well as the wider Caribbean Community (CARICOM). They described the recent United Nations General Assembly resolution on reparative justice as historic, noting that it had created an important platform for global discussions on reparations.</p>`,
    category: Category.News,
    author: 'LUTTERME Digest',
    authorId: 'u-lutterme-digest',
    publishedAt: '2026-11-30T06:58:08Z',
    location: 'Accra',
    imageUrl: createAnimatedArtwork(Category.News, 'desk-ghana-barbados-mission'),
    views: 420,
    trending: true,
    status: 'published',
    sourceUrl:
      'https://www.ghanabusinessnews.com/2026/11/30/ghana-to-open-a-mission-in-barbados-president-mahama/',
    sourceName: 'Ghana Business News',
    sourceType: 'publisher',
    autoPublished: true,
  },
  {
    id: 'desk-westerwelle-startup-hub',
    title: 'Westerwelle Foundation opens first West African startup hub in Ghana',
    excerpt:
      'Reported by Ghana Business News: the new Accra hub will link founders with mentorship, training, financing and international networks.',
    content: `Curated brief. Reported by Ghana Business News.

The Westerwelle Foundation, a German-based non-profit organisation, has opened its first startup hub in West Africa in Accra to support Ghanaian entrepreneurs and strengthen the country’s startup ecosystem.

The Westerwelle Startup Haus Accra is expected to provide young businesses with access to mentorship, training, financing opportunities and international business networks.

Speaking at the opening ceremony, Dr Bärbel Kofler, Parliamentary State Secretary to Germany’s Federal Minister for Economic Cooperation and Development, said the hub would provide practical support to entrepreneurs to develop their ideas, build sustainable businesses and access opportunities beyond the domestic market. She said the facility represented an important dimension of longstanding cooperation between Ghana and Germany, particularly in promoting entrepreneurship, private-sector development and economic ties.`,
    bodyHtml: `<p><strong>Curated brief. Reported by Ghana Business News.</strong></p><p>The Westerwelle Foundation, a German-based non-profit organisation, has opened its first startup hub in West Africa in Accra to support Ghanaian entrepreneurs and strengthen the country’s startup ecosystem.</p><p>The Westerwelle Startup Haus Accra is expected to provide young businesses with access to mentorship, training, financing opportunities and international business networks.</p><p>Speaking at the opening ceremony, Dr Bärbel Kofler, Parliamentary State Secretary to Germany’s Federal Minister for Economic Cooperation and Development, said the hub would provide practical support to entrepreneurs to develop their ideas, build sustainable businesses and access opportunities beyond the domestic market. She said the facility represented an important dimension of longstanding cooperation between Ghana and Germany, particularly in promoting entrepreneurship, private-sector development and economic ties.</p>`,
    category: Category.Business,
    author: 'LUTTERME Digest',
    authorId: 'u-lutterme-digest',
    publishedAt: '2026-11-30T06:50:49Z',
    location: 'Accra',
    imageUrl: createAnimatedArtwork(Category.Business, 'desk-westerwelle-startup-hub'),
    views: 360,
    trending: true,
    status: 'published',
    sourceUrl:
      'https://www.ghanabusinessnews.com/2026/11/30/westerwelle-foundation-opens-first-west-african-startup-hub-in-ghana/',
    sourceName: 'Ghana Business News',
    sourceType: 'publisher',
    autoPublished: true,
  },
  {
    id: 'desk-north-east-food-insecurity',
    title: 'North East region of Ghana records highest food insecurity – GSS',
    excerpt:
      'Reported by Ghana Business News: GSS says 42.2% of households in the North East Region had insufficient food consumption in Q3 2026.',
    content: `Curated brief. Reported by Ghana Business News.

The North East Region recorded the highest level of insufficient food consumption in Ghana in the third quarter of 2026, with 42.2 per cent of households affected, the Ghana Statistical Service (GSS) has reported.

The Upper East followed with 30.1 per cent, and Upper West with 29.5 per cent, according to the 2026 third-quarter Mobile Vulnerability Analysis and Mapping (mVAM) Survey Report. The Northern Region recorded 27.1 per cent, while Volta recorded 18.2 per cent, Savannah 13.2 per cent and Bono 11.3 per cent. These seven regions were above the national rate of 6.6 per cent of households with insufficient food consumption.

At the other end, Ashanti recorded 5.9 per cent, Western 1.4 per cent and Greater Accra 0.2 per cent. Ahafo, Bono East, Central, Eastern, Oti and Western North recorded zero estimates for vulnerable food consumption.`,
    bodyHtml: `<p><strong>Curated brief. Reported by Ghana Business News.</strong></p><p>The North East Region recorded the highest level of insufficient food consumption in Ghana in the third quarter of 2026, with 42.2 per cent of households affected, the Ghana Statistical Service (GSS) has reported.</p><p>The Upper East followed with 30.1 per cent, and Upper West with 29.5 per cent, according to the 2026 third-quarter Mobile Vulnerability Analysis and Mapping (mVAM) Survey Report. The Northern Region recorded 27.1 per cent, while Volta recorded 18.2 per cent, Savannah 13.2 per cent and Bono 11.3 per cent. These seven regions were above the national rate of 6.6 per cent of households with insufficient food consumption.</p><p>At the other end, Ashanti recorded 5.9 per cent, Western 1.4 per cent and Greater Accra 0.2 per cent. Ahafo, Bono East, Central, Eastern, Oti and Western North recorded zero estimates for vulnerable food consumption.</p>`,
    category: Category.News,
    author: 'LUTTERME Digest',
    authorId: 'u-lutterme-digest',
    publishedAt: '2026-11-30T06:45:33Z',
    location: 'Accra',
    imageUrl: createAnimatedArtwork(Category.News, 'desk-north-east-food-insecurity'),
    views: 510,
    status: 'published',
    sourceUrl:
      'https://www.ghanabusinessnews.com/2026/11/30/north-east-region-of-ghana-records-highest-food-insecurity-gss/',
    sourceName: 'Ghana Business News',
    sourceType: 'publisher',
    autoPublished: true,
  },
  {
    id: 'desk-jonathan-mensah-black-stars-manager',
    title: 'Jonathan Mensah named Black Stars team manager',
    excerpt:
      'Reported by MyJoyOnline: the former Ghana vice-captain returns to the national team in a management role.',
    content: `Curated brief. Reported by MyJoyOnline.

Former Ghana international Jonathan Mensah has been appointed Black Stars team manager, marking a new chapter in his nearly two-decade football career.

The appointment, effective immediately, was approved by the Executive Council of the Ghana Football Association (GFA) at its meeting on Friday, November 27, 2026. The former Black Stars vice-captain returns to the national team in a management capacity after years of distinguished service to Ghana.

Mensah represented Ghana at two FIFA World Cup tournaments in 2010 and 2014 and was a member of the historic squad that won the FIFA U-20 World Cup in 2009. He also featured in six Africa Cup of Nations tournaments between 2010 and 2019, helping Ghana reach the final in 2010 and 2015. The experienced defender earned 70 international caps and scored one goal for the Black Stars.`,
    bodyHtml: `<p><strong>Curated brief. Reported by MyJoyOnline.</strong></p><p>Former Ghana international Jonathan Mensah has been appointed Black Stars team manager, marking a new chapter in his nearly two-decade football career.</p><p>The appointment, effective immediately, was approved by the Executive Council of the Ghana Football Association (GFA) at its meeting on Friday, November 27, 2026. The former Black Stars vice-captain returns to the national team in a management capacity after years of distinguished service to Ghana.</p><p>Mensah represented Ghana at two FIFA World Cup tournaments in 2010 and 2014 and was a member of the historic squad that won the FIFA U-20 World Cup in 2009. He also featured in six Africa Cup of Nations tournaments between 2010 and 2019, helping Ghana reach the final in 2010 and 2015. The experienced defender earned 70 international caps and scored one goal for the Black Stars.</p>`,
    category: Category.Sports,
    author: 'LUTTERME Digest',
    authorId: 'u-lutterme-digest',
    publishedAt: '2026-11-30T05:23:00Z',
    location: 'Accra',
    imageUrl: 'https://www.myjoyonline.com/wp-content/uploads/2026/11/image-3283.png',
    views: 780,
    trending: true,
    status: 'published',
    sourceUrl: 'https://www.myjoyonline.com/jonathan-mensah-named-black-stars-team-manager/',
    sourceName: 'MyJoyOnline',
    sourceType: 'publisher',
    autoPublished: true,
  },
  {
    id: 'desk-martell-swift-academy-accra',
    title:
      '25 emerging music creatives and professionals unveiled for the Accra edition of Martell Swift Academy',
    excerpt:
      'Reported by JBKlutse: the Accra cohort begins mentor-led work ahead of a 6 December showcase.',
    content: `Curated brief. Reported by JBKlutse.

Twenty-five emerging music creatives and professionals have been unveiled for the Accra edition of Swift Academy, the pan-African talent development platform created by Martell and curated by Africa House.

The cohort was introduced at an industry mixer held at Kozo, Accra, bringing together selected Swift Academy participants, mentors and figures from across the music and creative industries as the programme moved into its first phase of activity.

Over the coming weeks, participants will take part in mentor-led conversations, breakout mentorship sessions, workshops, networking opportunities and creative collaborations, while gaining access to industry resources including studio time, professional development support and community spaces. The programme will culminate in a showcase and progress presentations on 6 December.`,
    bodyHtml: `<p><strong>Curated brief. Reported by JBKlutse.</strong></p><p>Twenty-five emerging music creatives and professionals have been unveiled for the Accra edition of Swift Academy, the pan-African talent development platform created by Martell and curated by Africa House.</p><p>The cohort was introduced at an industry mixer held at Kozo, Accra, bringing together selected Swift Academy participants, mentors and figures from across the music and creative industries as the programme moved into its first phase of activity.</p><p>Over the coming weeks, participants will take part in mentor-led conversations, breakout mentorship sessions, workshops, networking opportunities and creative collaborations, while gaining access to industry resources including studio time, professional development support and community spaces. The programme will culminate in a showcase and progress presentations on 6 December.</p>`,
    category: Category.Entertainment,
    author: 'LUTTERME Digest',
    authorId: 'u-lutterme-digest',
    publishedAt: '2026-11-30T08:38:57Z',
    location: 'Accra',
    imageUrl: createAnimatedArtwork(
      Category.Entertainment,
      'desk-martell-swift-academy-accra'
    ),
    views: 290,
    status: 'published',
    sourceUrl:
      'https://www.jbklutse.com/martell-swift-academy-25-emerging-music-creatives-and-professionals/',
    sourceName: 'JBKlutse',
    sourceType: 'publisher',
    autoPublished: true,
  },
  {
    id: 'desk-neurovoc-wellness-center',
    title: 'NeuroVoc Africa Wellness Center opens on December 1',
    excerpt:
      'Reported by JBKlutse: the Afienya facility will offer psychosocial rehabilitation, physical health and addiction services.',
    content: `Curated brief. Reported by JBKlutse.

NeuroVoc Africa Ltd, described by JBKlutse as Ghana’s first culturally adaptive Employee Assistance Program company, has announced the opening of the NeuroVoc Wellness Center, a 17-unit, 44-bed psychosocial rehabilitation hospital in Jerusalem, Afienya, Accra. The Center begins providing services on December 1, 2026.

The report says the Wellness Center is the first facility of its kind in Ghana, treating mental illness, physical health and addiction in one place. It is intended to fill a gap for Afienya and surrounding communities, where JBKlutse says there is currently no psychiatric hospital within 25 miles.

The Center is fully renovated and has completed required regulatory inspections and licensing, including the Health Facilities Regulatory Agency (HeFRA), the Environmental Protection Agency (EPA), the Ghana National Fire Service and the Narcotics Control Commission (NACOC).`,
    bodyHtml: `<p><strong>Curated brief. Reported by JBKlutse.</strong></p><p>NeuroVoc Africa Ltd, described by JBKlutse as Ghana’s first culturally adaptive Employee Assistance Program company, has announced the opening of the NeuroVoc Wellness Center, a 17-unit, 44-bed psychosocial rehabilitation hospital in Jerusalem, Afienya, Accra. The Center begins providing services on December 1, 2026.</p><p>The report says the Wellness Center is the first facility of its kind in Ghana, treating mental illness, physical health and addiction in one place. It is intended to fill a gap for Afienya and surrounding communities, where JBKlutse says there is currently no psychiatric hospital within 25 miles.</p><p>The Center is fully renovated and has completed required regulatory inspections and licensing, including the Health Facilities Regulatory Agency (HeFRA), the Environmental Protection Agency (EPA), the Ghana National Fire Service and the Narcotics Control Commission (NACOC).</p>`,
    category: Category.Lifestyle,
    author: 'LUTTERME Digest',
    authorId: 'u-lutterme-digest',
    publishedAt: '2026-11-30T08:44:29Z',
    location: 'Afienya',
    imageUrl: createAnimatedArtwork(Category.Lifestyle, 'desk-neurovoc-wellness-center'),
    views: 240,
    status: 'published',
    sourceUrl: 'https://www.jbklutse.com/neurovoc-africa-wellness-center-opens-on-december-1/',
    sourceName: 'JBKlutse',
    sourceType: 'publisher',
    autoPublished: true,
  },
];
