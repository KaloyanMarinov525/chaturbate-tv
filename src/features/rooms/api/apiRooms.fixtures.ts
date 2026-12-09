// Synthetic feed items shaped like the affiliate online-rooms API. Not real performers.

export const completeApiRoom = {
  username: 'Sample_Room',
  display_name: 'Sample Room',
  gender: 'f',
  age: 25,
  location: 'Somewhere',
  current_show: 'public',
  room_subject: 'Hello &amp; welcome! <b>Goal</b>: 100 tokens #music #Chill',
  tags: ['music', '#Chill', '', 'music'],
  is_new: false,
  num_users: 1234,
  num_followers: 56789,
  spoken_languages: 'English',
  country: 'XX',
  is_hd: true,
  image_url: 'https://thumbs.example.test/riw/sample_room.jpg',
  image_url_360x270: 'https://thumbs.example.test/ri/sample_room.jpg',
  chat_room_url: 'https://example.test/sample_room/',
  iframe_embed: '<iframe src="https://example.test/embed"></iframe>',
  seconds_online: 3600,
  slug: 'sample_room',
};

export const minimalApiRoom = {
  username: 'minimal_room',
  num_users: 7,
};

export const createApiRoomPage = (roomCount: number, startIndex = 0, totalCount = roomCount) => {
  const results = Array.from({ length: roomCount }, (_, offset) => ({
    username: `room_${startIndex + offset}`,
    num_users: 1000 - (startIndex + offset),
    gender: 'f',
    tags: ['music'],
  }));

  return { results, count: totalCount };
};
