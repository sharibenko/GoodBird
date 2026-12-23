export function divisions(teams) {
  const ordered = teams.filter(t => t.score !== null).sort((a,b) => a.score-b.score || a.name.localeCompare(b.name));
  const split = Math.ceil(ordered.length / 2);
  return [ordered.slice(0,split), ordered.slice(split)].map(group => {
    let place = 0;
    return group.map((team,i) => {
      if (!i || team.score !== group[i-1].score) place = i+1;
      return {...team,place};
    });
  });
}
