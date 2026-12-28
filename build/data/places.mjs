/** Cities and niches for /influencers. The `local` lines make each page about
 * that city, so keep them specific when adding one. */
export const cities = {
  hyderabad: {
    name: 'Hyderabad',
    languages: ['Telugu', 'Hindi', 'Urdu', 'English'],
    areas: 'Banjara Hills, Jubilee Hills, Madhapur, Gachibowli and the Old City',
    near: ['bengaluru', 'chennai', 'pune'],
    local: {
      food: 'Biryani houses, Irani cafés and the cloud kitchens around Gachibowli all compete for the same evening crowd, so a creator who films in Telugu or Urdu can stand out from English-only reviews.',
      fashion: 'Pearls, bridal wear and handloom sit next to streetwear labels here. Wedding season and Ramzan shopping around Charminar are the two moments to plan ahead for.',
      beauty: 'Bridal make-up artists, skin clinics and salons in Jubilee Hills and Kukatpally do well with before-and-after Reels in Telugu.',
      tech: 'HITEC City gives the city a large audience of working professionals, which suits gadget shops, co-working spaces and app launches.',
      fitness: 'Gyms and yoga studios around Gachibowli and Kondapur want people who live close enough to join, so ask for a creator whose followers are in west Hyderabad.',
      lifestyle: 'Weekend plans, new cafés, gated-community living and family outings are popular themes, often mixing Telugu, Hindi and English in one Reel.'
    }
  },
  mumbai: {
    name: 'Mumbai',
    languages: ['Marathi', 'Hindi', 'Gujarati', 'English'],
    areas: 'Bandra, Andheri, Lower Parel, Powai, Thane and Navi Mumbai',
    near: ['pune', 'hyderabad', 'bengaluru'],
    local: {
      food: 'Travel time decides where people eat, so a creator based in the same suburb as your outlet is usually worth more than a bigger name across the city.',
      fashion: 'With the film and fashion industries close by, styling is polished and creators are often booked early. Smaller labels do well with try-on Reels from Bandra and Andheri creators.',
      beauty: 'Humidity-proof make-up, monsoon hair care and salon visits are easy local hooks for skincare and salon brands.',
      tech: 'Fintech and D2C brands are concentrated here, so tech creators often explain apps and services as well as reviewing gadgets.',
      fitness: 'Compact studios, running groups on Marine Drive and home workouts for small flats are formats local audiences recognise.',
      lifestyle: 'Commuting, small-home ideas and weekend trips to Lonavala or Alibaug are themes that work across Marathi and Hindi audiences.'
    }
  },
  bengaluru: {
    name: 'Bengaluru',
    languages: ['Kannada', 'English', 'Hindi', 'Tamil', 'Telugu'],
    areas: 'Indiranagar, Koramangala, HSR Layout, Whitefield and Jayanagar',
    near: ['chennai', 'hyderabad', 'mumbai'],
    local: {
      food: 'Speciality coffee, breweries and darshinis each have their own following. Choose a Kannada creator for neighbourhood reach and an English one for Koramangala and Indiranagar.',
      fashion: 'Comfortable office wear, thrift finds and homegrown labels suit an audience that dresses casually and shops online.',
      beauty: 'Hard water, hair fall and simple routines are the questions local audiences ask, which gives skincare and haircare brands a natural way in.',
      tech: 'The city’s start-up audience makes it a strong place for app launches, developer tools and gadget reviews, usually in English with a growing Kannada audience.',
      fitness: 'Cubbon Park runs, cycling groups and climbing gyms are familiar settings, and many creators already film outdoors.',
      lifestyle: 'Rentals, pets, plants, remote work and weekend trips to Coorg or Nandi Hills are dependable themes.'
    }
  },
  delhi: {
    name: 'Delhi',
    languages: ['Hindi', 'English', 'Urdu'],
    areas: 'Connaught Place, Hauz Khas, Karol Bagh, Rajouri Garden, Gurugram and Noida',
    near: ['mumbai', 'pune', 'kolkata'],
    local: {
      food: 'Street food in Chandni Chowk, cafés in Hauz Khas and family restaurants in Rajouri Garden reach very different people, so match the creator to the neighbourhood.',
      fashion: 'Lajpat Nagar, Sarojini Nagar and the bridal stores of Chandni Chowk make haul and price-reveal Reels a local favourite, mostly in Hindi.',
      beauty: 'Dry winters, pollution care and wedding make-up are timely hooks for skincare brands, salons and clinics.',
      tech: 'Nehru Place and the offices of Gurugram and Noida give gadget and app creators both bargain hunters and professionals to speak to.',
      fitness: 'Early-morning park groups and large gyms in Gurugram and west Delhi are common settings, with air quality shaping winter content.',
      lifestyle: 'Markets, metro days out, weddings and home décor work well with Hindi-first audiences across Delhi NCR.'
    }
  },
  pune: {
    name: 'Pune',
    languages: ['Marathi', 'Hindi', 'English'],
    areas: 'Koregaon Park, Kothrud, Viman Nagar, Baner and Hinjawadi',
    near: ['mumbai', 'hyderabad', 'bengaluru'],
    local: {
      food: 'Students and IT staff keep cafés, misal places and late-night kitchens busy, and Marathi food pages are strong in Kothrud and the old city.',
      fashion: 'College audiences favour affordable everyday looks, while Marathi festive wear peaks around Ganeshotsav and Gudi Padwa.',
      beauty: 'Salons and dermatology clinics in Baner and Viman Nagar can use Marathi explainers to reach families as well as students.',
      tech: 'Engineering students and IT parks in Hinjawadi make budget laptops, phones and learning apps a natural fit.',
      fitness: 'Hill walks at Vetal Tekdi, trekking groups and running clubs give gyms and sportswear brands ready-made settings.',
      lifestyle: 'Student life, trekking weekends and settling into a new city are themes with a loyal audience.'
    }
  },
  chennai: {
    name: 'Chennai',
    languages: ['Tamil', 'English', 'Telugu'],
    areas: 'T. Nagar, Anna Nagar, Adyar, Velachery and OMR',
    near: ['bengaluru', 'hyderabad', 'kolkata'],
    local: {
      food: 'Filter coffee, seafood and biryani pages have devoted followers, and Tamil voice-overs usually matter more than polished editing.',
      fashion: 'T. Nagar’s silk and jewellery stores plan around Deepavali, Pongal and the wedding months, so book creators well before then.',
      beauty: 'Heat-friendly skincare, oiling routines and bridal looks are the topics Tamil audiences search for.',
      tech: 'Offices along OMR and a strong Tamil tech scene on YouTube make explainers and phone reviews a good match.',
      fitness: 'Beach runs at Besant Nagar, yoga and silambam give local studios something recognisable to film.',
      lifestyle: 'Temple visits, home organisation, family routines and East Coast Road drives all suit Tamil-first creators.'
    }
  },
  kolkata: {
    name: 'Kolkata',
    languages: ['Bengali', 'Hindi', 'English'],
    areas: 'Park Street, Salt Lake, New Town, Gariahat and Behala',
    near: ['delhi', 'hyderabad', 'chennai'],
    local: {
      food: 'Rolls, sweets and Park Street restaurants have loyal Bengali food pages, and Durga Puja is the busiest few weeks of the year.',
      fashion: 'Gariahat sarees, handloom and boutique labels sell hardest before Durga Puja and Poila Boishakh.',
      beauty: 'Puja make-up looks, saree styling and affordable skincare are reliable themes for salons and small brands.',
      tech: 'Salt Lake’s Sector V and a large student audience suit budget gadgets, learning apps and Bengali-language explainers.',
      fitness: 'Morning walks at Rabindra Sarobar, football and home workouts are familiar, low-cost settings for local gyms.',
      lifestyle: 'Books, theatre, home décor, adda and weekend trips to Shantiniketan speak directly to Bengali audiences.'
    }
  }
};

/** `factor` moves the general rupee estimate for the niche (see rates.mjs). */
export const niches = {
  food: {
    name: 'Food', people: 'food creators', factor: 1, near: ['lifestyle', 'fitness', 'beauty'],
    buyers: 'cafés, restaurants, cloud kitchens and packaged-food brands',
    brief: 'One Reel filmed at your outlet that shows three dishes, the price of each and how to find you, plus two Stories with your map link.',
    check: 'Look for clear shots of the food, prices said out loud and comments from people asking where the place is.'
  },
  fashion: {
    name: 'Fashion', people: 'fashion creators', factor: 1.2, near: ['beauty', 'lifestyle', 'fitness'],
    buyers: 'boutiques, D2C labels, jewellers and saree stores',
    brief: 'One try-on Reel with three looks, your sizes and prices on screen, and a coupon code in the caption.',
    check: 'Check that outfits are shown in motion and that comments ask about size, price and fabric.'
  },
  beauty: {
    name: 'Beauty', people: 'beauty creators', factor: 1.3, near: ['fashion', 'lifestyle', 'fitness'],
    buyers: 'salons, skin clinics and skincare brands',
    brief: 'One Reel that follows a visit or a two-week routine, with honest results and no medical claims, plus two Stories answering questions.',
    check: 'Prefer creators who show skin without heavy filters and who say clearly when a post is paid.'
  },
  tech: {
    name: 'Tech', people: 'tech creators', factor: 1.4, near: ['lifestyle', 'fitness', 'fashion'],
    buyers: 'gadget shops, apps, SaaS products and repair services',
    brief: 'One YouTube Short or Reel that solves a single problem with your product in under 45 seconds, with the link in the description.',
    check: 'Read the comments: useful questions about the product are worth more than a high like count.'
  },
  fitness: {
    name: 'Fitness', people: 'fitness creators', factor: 1, near: ['food', 'lifestyle', 'beauty'],
    buyers: 'gyms, yoga studios, physiotherapy clinics and nutrition brands',
    brief: 'One Reel of a real session at your studio with the trial offer on screen, plus a Story poll about class timings.',
    check: 'Look for safe form, realistic promises and followers who live near your location.'
  },
  lifestyle: {
    name: 'Lifestyle', people: 'lifestyle creators', factor: 1, near: ['fashion', 'food', 'beauty'],
    buyers: 'home, travel, stationery, gifting and family brands',
    brief: 'One day-in-the-life Reel where your product appears naturally at least twice, plus two Stories with a link.',
    check: 'Make sure paid posts sit comfortably beside the creator’s normal posts and get a similar response.'
  }
};
