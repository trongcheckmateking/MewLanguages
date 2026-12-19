// Topic-specific memory cues, suggestions and reasons for the MEW writing prompts.
const ideas =
  `first painting|pair each new painter with a volunteer curator|A short note beside each painting could tell visitors what the artist tried for the first time.
shared garden|reserve one sunny corner for raised beds|Older residents could tend herbs without bending down, and children could learn to grow food alongside them.
short chapters|start with a short illustrated mystery|A picture at the beginning of each chapter would help new readers follow the plot without a dictionary.
local business|ask a local baker to bring a sample budget|Seeing how flour prices affect the price of a loaf would make the discussion useful for young entrepreneurs.
safe driving|include a supervised session in an empty car park|New drivers could practise stopping safely before they have to deal with traffic on a busy road.
subtitles|test the size of the captions from the back row|Viewers who rely on subtitles need enough time to read each line while following the action on screen.
campus tour|add a quiet stop at the student support centre|Students arriving from another city would know where to get help with housing before classes begin.
playground|ask families to mark unsafe areas on a map|Parents know which paths are hard to use with a wheelchair and which swings need urgent repairs.
laptop repair|set up a supervised table for simple repairs|Learning to replace a worn cable safely could save a student the cost of a new computer.
vegetarian menu|offer a tasting session with clear ingredient labels|A small sample would help diners choose a dish they enjoy and check for ingredients they must avoid.
audience vote|hold a secret vote before and after the debate|Comparing the results would reveal which arguments changed people's minds without putting individual voters under pressure.
pronunciation|record one short conversation at the end of each meeting|Members could listen again at home and notice how their stress and rhythm improve over several weeks.
local stories|interview shopkeepers who remember the old market|Their stories would show younger viewers how the neighbourhood has changed in ways that photographs cannot capture.
fitness classes|keep one early class on a weekday|Several members work in shops on Saturdays and would otherwise lose their only chance to exercise with us.
food waste|ask guests to choose a portion size when booking|The kitchen could order just enough food and use the savings to offer a wider choice of dishes.
seed exchange|label each packet with its ideal planting month|First time gardeners would know when to sow their seeds and could share the results at our next meeting.
sleep|collect anonymous questions before the talk|Students who work night shifts might feel more comfortable asking about their routines without giving their names.
electricity|compare two sample bills from the same flat|Tenants could see which small changes actually reduced costs without having to buy new appliances or share private details.
exchange evening|rotate conversation partners every ten minutes|Newcomers would have a reason to approach several people instead of spending the whole evening with one friend.
language partners|match partners who share a hobby|Talking about familiar interests would give beginners a reason to use new expressions even when they feel nervous.
online screening|keep a small screening room open at the club|Members without reliable internet access could still watch the same film and join the discussion with their friends.
audio guides|test the first recording with visitors from different countries|Their comments would help us improve the pace and clarity of each recording before we translate the entire collection.
public concert|arrange a short acoustic set in the afternoon|Families could listen after school and nearby residents would have a quiet evening once the performance was over.
river cleanup|assign volunteers to clearly marked sections of the riverbank|Small teams could work on dry ground and report dangerous objects to the council instead of handling them.
camping trip|offer two replacement dates and a refund option|Members who have already arranged time off work could choose a suitable date without losing their deposit.
portraits|let each worker choose their final photograph and caption|People who share their stories deserve a say in how their working lives are presented to the public.
book swap|set aside a shelf of books that require no exchange|A student with no books to donate could still take a novel home and return it when ready.
robotics|lend each team the same basic kit|Students with limited budgets could compete on the strength of their designs without paying for expensive parts.
new members|invite each visitor to two guided events during the trial|Meeting a familiar face at the second event could help a shy newcomer decide whether to stay with us.
extra coach|ask the new coach to run small beginner sessions|New players could get individual feedback on basic movements while experienced players continue training together on the main court.
tablet loans|include a short demonstration when students collect their tablets|Students could learn to submit assignments and find technical support before their first deadline causes unnecessary stress.
news programme|give student reporters a regular local news segment|A weekly report on transport changes would help commuters and give new presenters a chance to practise live interviews.
budget trip|publish a complete cost breakdown before taking deposits|Students could plan for meals and local transport as well as accommodation without worrying about unexpected expenses on arrival.
summer tour|offer a local day trip to anyone who still wants to travel|Members who have already booked leave could spend time together without having to pay for another hotel reservation.
hill walk|provide a shorter route that meets the group for lunch|Walkers recovering from an injury could enjoy the social side of the trip without attempting a steep climb.
newsletter|reserve a page for short pieces by new writers|A limit of one hundred words would make a first submission less intimidating and leave space for several voices.
clothing fair|include a small repair station beside the clothing stalls|Visitors could learn to sew on a button or mend a seam instead of throwing away a favourite garment.
English only|give beginners picture cards for common requests|A student who forgets a word could point to a picture and keep the conversation going in English.
storytelling|offer a separate category for stories told in pairs|Younger speakers could share the stage with a friend and practise speaking clearly in front of an audience.
park access|set aside a few free places for visitors without online bookings|Local residents without internet access could still visit the park while staff keep a reliable count at the entrance.`
    .split('\n')
    .map((line) => line.split('|'));
export function writingKey(i, proposal) {
  const [hook, idea, reason] = ideas[i];
  const casual = `Hi Mai,\n\nHave you heard about the plan to ${proposal}? Why don't we ${idea}? I think it would make a difference to everyone here. Could we talk it over after class and send our suggestion together?\n\nCheers,\nLinh`;
  const formal = `Dear Club Manager,\n\nThank you for inviting members to comment on the proposal to ${proposal}. I appreciate your work on this plan and would like to suggest one change.\n\nPerhaps we could ${idea}. ${reason} It would be helpful to find out how many people would be interested before we make a final decision.\n\nCould we discuss this at our next meeting? I would be happy to prepare a short survey for members who cannot attend and share the results with the committee. That would give everyone a chance to contribute while we still have time to make adjustments.\n\nThank you for considering my suggestion. I look forward to hearing from you.\n\nYours faithfully,\nLinh Nguyen`;
  return {
    hook,
    idea,
    reason,
    casual:
      casual.split(/\s+/).length > 50
        ? casual.replace(
            'I think it would make a difference to everyone here.',
            'Everyone could benefit from this.',
          )
        : casual,
    formal,
  };
}
